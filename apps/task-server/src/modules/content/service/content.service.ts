// ** Nest Imports
import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  AdminAlarmTypeEnum,
  AlarmTypeEnum,
  AuthorityLevelEnum,
  AuthorityTypeEnum,
  BadRequestException,
  ContentLevelEnum,
  ContentListDto,
  ContentPriorityEnum,
  ContentStatusEnum,
  ContentUpdateStatusDto,
  ForbiddenException,
  HistoryStatusEnum,
  InternalServerErrorException,
  IssueCreateDto,
  IssueGetOneDto,
  IssueListDto,
  IssueUpdateDto,
  NotFoundException,
  ProjectMemberRole,
  TaskCreateDto,
  TaskGetListDto,
  TaskGetOneDto,
  TaskHistoryDto,
  TaskUpdateDto,
  User,
  IssueDataDto,
  TaskDataDto,
  TaskGetCreateDataDto,
  GetTaskCreateDataDto,
} from 'common-nestjs';

// ** Custom Module Imports
import ContentRepository from '../repository/content.repository';
import AlarmRepository from '../../alarm/repository/alarm.repository';
import TicketRepository from '../../ticket/repository/ticket.repository';
import HistoryRepository from '../../history/repository/history.repository';
import HistoryService from '../../history/service/history.service';
import IssueRepository from '../../issue/repository/issue.repository';
import AuthorityRepository from '../../authority/repository/authority.repository';
import WbsRepository from '../../wbs/repository/wbs.repository';
import AdminAlarmRepository from '../../alarm/repository/admin.alarm.repository';
import MentionRepository from '../../mention/repository/mention.repository';
import AverageStayTimeService from '../../dashboard/service/average.stay.time.service';

// ** Utils Imports
import dayjs from 'dayjs';

// ** Dto Imports

@Injectable()
export default class ContentService {
  constructor(
    private readonly contentRepository: ContentRepository,
    private readonly wbsRepository: WbsRepository,
    private readonly alarmRepository: AlarmRepository,
    private readonly adminAlarmRepository: AdminAlarmRepository,
    private readonly ticketRepository: TicketRepository,
    private readonly historyRepository: HistoryRepository,
    private readonly historyService: HistoryService,
    private readonly issueRepository: IssueRepository,
    private readonly authorityRepository: AuthorityRepository,
    private readonly mentionRepository: MentionRepository,
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
    private readonly averageStayTimeService: AverageStayTimeService,
  ) {}

  private logger = new Logger(ContentService.name);

  /**
   * 업무 생성 데이터 조회
   */
  async getCreateData(
    user: User,
    dto: GetTaskCreateDataDto,
  ): Promise<TaskGetCreateDataDto> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: dto.projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    try {
      const wbsList = await this.wbsRepository.find({
        where: {
          projectUid: dto.projectUid,
          isDeleted: false,
        },
      });

      const wbsListDto = [];
      for (const wbs of wbsList) {
        const partListDto = [];
        const partList = await this.ticketRepository
          .createQueryBuilder('ticket')
          .select('ticket.part', 'part')
          .where('ticket.wbs_id = :wbsId', {
            wbsId: wbs.wbsId,
          })
          .andWhere('ticket.is_deleted = false')
          .groupBy('ticket.part')
          .getRawMany();

        for (const part of partList) {
          const division = await this.ticketRepository
            .createQueryBuilder('ticket')
            .select('ticket.division', 'division')
            .where('ticket.wbs_id = :wbsId', {
              wbsId: wbs.wbsId,
            })
            .andWhere('ticket.part = :part', {
              part: part.part,
            })
            .andWhere('ticket.is_deleted = false')
            .groupBy('ticket.division')
            .getRawMany();

          const divisionList = division.map((division) => ({
            division: division.division,
          }));

          partListDto.push({
            part: part.part,
            divisionList: divisionList,
          });
        }
        wbsListDto.push({
          wbsId: wbs.wbsId,
          partList: partListDto,
        });
      }

      return {
        projectUid: dto.projectUid,
        wbsList: wbsListDto,
      };
    } catch (error) {
      this.logger.error(error);
      if (error.errorCode) {
        throw error;
      } else {
        throw new InternalServerErrorException(
          '업무 생성 데이터 조회 중 오류가 발생했습니다.',
        );
      }
    }
  }

  /**
   * 업무 생성
   * @param user 사용자
   * @param dto 업무 생성 요청 DTO
   * @returns 업무 생성 성공 여부
   */
  async createTask(user: User, dto: TaskCreateDto): Promise<TaskDataDto> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: dto.projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    const authority = await this.authorityRepository.findOne({
      where: {
        projectUid: dto.projectUid,
        type: AuthorityTypeEnum.TASK_CREATE,
      },
    });

    if (
      !(
        userInfo?.role === ProjectMemberRole.CREATER ||
        userInfo?.role === ProjectMemberRole.LEADER ||
        authority?.level === AuthorityLevelEnum.ALLOW
      )
    ) {
      throw new ForbiddenException('권한이 없습니다.');
    }

    const createrUid = project?.memberUid;
    const createrName = userInfo?.name;

    try {
      const wbs = await this.wbsRepository.findOne({
        where: {
          projectUid: dto?.projectUid,
          wbsId: dto?.wbsId,
          isDeleted: false,
        },
      });

      if (!wbs) {
        throw new NotFoundException('WBS를 찾을 수 없습니다.');
      }

      const order = await this.ticketRepository.findOne({
        where: {
          wbs: {
            wbsId: dto?.wbsId,
          },
          projectUid: dto?.projectUid,
          isDeleted: false,
        },
        order: {
          order: 'DESC',
        },
      });

      const ticket = await this.ticketRepository.save({
        wbs: wbs,
        projectUid: dto?.projectUid,
        title: dto?.title,
        createrUid: createrUid,
        createrName: createrName,
        order: order ? order.order + 1 : 1,
        part: dto?.part,
        division: dto?.division,
      });

      const content = await this.contentRepository.save({
        ticket: ticket,
        projectUid: dto?.projectUid,
        createrUid: createrUid,
        createrName: createrName,
        workerUid: dto?.workerUid,
        workerName: dto?.workerName,
        title: dto?.title,
        detail: dto?.detail,
        startDate: dto?.startDate,
        endDate: dto?.endDate,
        priority: dto?.priority,
        level: dto?.level,
        status: ContentStatusEnum.WAIT,
      });

      await this.historyRepository.save({
        projectUid: dto?.projectUid,
        createrUid: createrUid,
        createrName: createrName,
        status: HistoryStatusEnum.CREATE,
        detail: `업무 '${dto?.title}'이(가) 생성되었습니다.`,
        order: 1,
        content: content,
      });

      if (dto?.workerUid) {
        await this.alarmRepository.save({
          projectUid: dto?.projectUid,
          memberUid: dto?.workerUid,
          targetId: ticket?.ticketId,
          type: AlarmTypeEnum.WORK,
          detail: `업무 '${dto?.title}'이(가) 할당되었습니다.`,
        });
      }

      return this.getTask(
        user,
        {
          projectUid: dto?.projectUid,
          ticketId: ticket?.ticketId,
        },
        true,
      );
    } catch (error) {
      this.logger.error(error);
      if (error.errorCode) {
        throw error;
      } else {
        throw new InternalServerErrorException('작업 생성에 실패했습니다.');
      }
    }
  }

  /**
   * 업무 조회
   * @param user 사용자
   * @param dto 업무 조회 요청 DTO
   * @param isInternal 내부 호출 여부
   * @returns 업무 정보
   */ async getTask(
    user: User,
    dto: TaskGetOneDto,
    isInternal: boolean = false,
  ): Promise<TaskDataDto> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    const memberList = await this.userServiceClient
      .send('project.find.member.list.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
        },
      })
      .toPromise();

    try {
      const content = await this.contentRepository
        .createQueryBuilder('content')
        .innerJoinAndSelect(
          'content.ticket',
          'ticket',
          'ticket.isDeleted = false',
        )
        .innerJoinAndSelect('ticket.wbs', 'wbs', 'wbs.isDeleted = false')
        .where('content.projectUid = :projectUid', {
          projectUid: dto?.projectUid,
        })
        .andWhere('ticket.ticketId = :ticketId', {
          ticketId: dto?.ticketId,
        })
        .getOne();

      if (!content) {
        throw new NotFoundException('업무를 찾을 수 없습니다.');
      }

      const part = await this.ticketRepository
        .createQueryBuilder('ticket')
        .select('ticket.part', 'part')
        .where('ticket.wbs_id = :wbsId', {
          wbsId: content.ticket.wbs.wbsId,
        })
        .andWhere('ticket.is_deleted = false')
        .groupBy('ticket.part')
        .getRawMany();

      const partList = await Promise.all(
        part.map(async (part) => {
          const division = await this.ticketRepository
            .createQueryBuilder('ticket')
            .select('ticket.division', 'division')
            .where('ticket.wbs_id = :wbsId', {
              wbsId: content.ticket.wbs.wbsId,
            })
            .andWhere('ticket.part = :part', {
              part: part.part,
            })
            .andWhere('ticket.is_deleted = false')
            .groupBy('ticket.division')
            .getRawMany();

          const divisionList = division.map((division) => ({
            division: division.division,
          }));

          return {
            part: part.part,
            divisionList: divisionList,
          };
        }),
      );

      const historys = await this.historyRepository.find({
        where: {
          content: { contentId: content.contentId },
          isDeleted: false,
        },
        order: {
          order: 'DESC',
        },
      });

      const issueList: IssueListDto[] = [];
      const issues = await this.issueRepository
        .createQueryBuilder('issue')
        .innerJoinAndSelect(
          'issue.content',
          'content',
          'content.isDeleted = false',
        )
        .innerJoinAndSelect(
          'issue.ticket',
          'ticket',
          'ticket.isDeleted = false',
        )
        .where('issue.projectUid = :projectUid', {
          projectUid: dto?.projectUid,
        })
        .andWhere('ticket.ticketId = :ticketId', {
          ticketId: content.ticket.ticketId,
        })
        .andWhere('issue.isDeleted = false')
        .getMany();

      const taskHistory: TaskHistoryDto[] = [];
      for (const history of historys) {
        taskHistory.push({
          createrUid: history.createrUid,
          createrName: history.createrName,
          status: history.status,
          order: history.order,
          delayReason: history.delayReason,
          detail: history.detail,
          beforeStatus: history.beforeStatus,
          afterStatus: history.afterStatus,
          createdDate: history.createdDate,
        });
      }

      for (const issue of issues) {
        issueList.push({
          issueId: issue.issueId,
          title: issue.content.title,
          workerUid: issue.content.workerUid,
          workerName: issue.content.workerName,
          status: issue.content.status,
        });
      }

      return {
        projectUid: dto?.projectUid,
        data: {
          ticketId: content.ticket.ticketId,
          title: content.title,
          part: content.ticket.part,
          division: content.ticket.division,
          detail: content.detail,
          startDate: content.startDate,
          endDate: content.endDate,
          status: content.status,
          priority: content.priority,
          workerUid: content.workerUid,
          workerName: content.workerName,
          memberList: memberList,
          level: content.level,
          issueList: issueList,
          taskHistory: taskHistory,
          partList: partList,
        },
      };
    } catch (error) {
      this.logger.error(error);
      if (error.errorCode) {
        throw error;
      } else {
        throw new NotFoundException('업무 조회 중 오류가 발생했습니다.');
      }
    }
  }

  /**
   * 업무 수정
   * @param user 사용자
   * @param dto 업무 수정 요청 DTO
   * @returns 업무 수정 성공 여부
   */
  async updateTask(user: User, dto: TaskUpdateDto): Promise<TaskDataDto> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    const authority = await this.authorityRepository.findOne({
      where: {
        projectUid: dto?.projectUid,
        type: AuthorityTypeEnum.TASK_CREATE,
      },
    });

    if (
      !(
        userInfo?.role === ProjectMemberRole.CREATER ||
        userInfo?.role === ProjectMemberRole.LEADER ||
        authority?.level === AuthorityLevelEnum.ALLOW
      )
    ) {
      throw new ForbiddenException('권한이 없습니다.');
    }

    const createrUid = project?.memberUid;
    const createrName = userInfo?.name;

    const isOwnAllow =
      authority?.level === AuthorityLevelEnum.OWN_ALLOW || false;

    try {
      const ticket = await this.ticketRepository
        .createQueryBuilder('ticket')
        .innerJoinAndSelect(
          'ticket.content',
          'content',
          'content.isDeleted = false',
        )
        .where('ticket.projectUid = :projectUid', {
          projectUid: dto?.projectUid,
        })
        .andWhere('ticket.ticketId = :ticketId', {
          ticketId: +dto?.ticketId,
        })
        .andWhere('ticket.isDeleted = false')
        .getOne();

      if (!ticket) {
        throw new NotFoundException('티켓을 찾을 수 없습니다.');
      }

      if (isOwnAllow) {
        if (userInfo?.uid !== ticket?.content?.workerUid) {
          throw new ForbiddenException('권한이 없습니다.');
        }
      }

      // 수정 기록 생성
      let fastHistory = await this.historyRepository.findOne({
        where: { content: { contentId: ticket?.content?.contentId } },
        order: { order: 'DESC' },
      });
      if (!fastHistory) {
        fastHistory = await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CREATE,
          detail: `업무 '${ticket?.title}'이(가) 생성되었습니다.`,
          order: 1,
          content: ticket?.content,
        });
      }
      let historyOrder = fastHistory.order;

      // 시작일 수정
      if (
        dto?.startDate &&
        dayjs(ticket.content.startDate).format('YYYY-MM-DD') !==
          dayjs(dto?.startDate).format('YYYY-MM-DD')
      ) {
        await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CHANGE,
          detail: `시작일이 '${dayjs(ticket.content.startDate).format(
            'YYYY-MM-DD',
          )}'에서 '${dayjs(dto?.startDate).format(
            'YYYY-MM-DD',
          )}'(으)로 수정되었습니다.`,
          order: ++historyOrder,
          content: ticket?.content,
        });
        ticket.content.startDate = dto?.startDate;
      }

      // 종료일 수정
      if (
        dto?.endDate &&
        dayjs(ticket.content.endDate).format('YYYY-MM-DD') !==
          dayjs(dto?.endDate).format('YYYY-MM-DD')
      ) {
        await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CHANGE,
          detail: `종료일이 '${dayjs(ticket.content.endDate).format(
            'YYYY-MM-DD',
          )}'에서 '${dayjs(dto?.endDate).format(
            'YYYY-MM-DD',
          )}'(으)로 수정되었습니다.`,
          order: ++historyOrder,
          content: ticket?.content,
        });
        ticket.content.endDate = dto?.endDate;
      }

      // 담당자 수정
      if (ticket?.content?.workerUid !== dto?.workerUid && dto?.workerUid) {
        const isInitialAssignment = !ticket?.content?.workerUid; // 초기 배정 여부
        const isReassignment =
          ticket?.content?.workerUid &&
          ticket?.content?.status === ContentStatusEnum.REJECT; // 재배정 여부 (REJECT 상태에서 workerUid 재할당)

        await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CHANGE,
          detail: `담당자가 '${ticket?.content?.workerName}'에서 '${dto?.workerName}'(으)로 수정되었습니다.`,
          order: ++historyOrder,
          content: ticket?.content,
        });
        if (ticket.content.workerUid) {
          await this.alarmRepository.save({
            projectUid: dto?.projectUid,
            memberUid: ticket?.content?.workerUid,
            targetId: ticket?.ticketId,
            type: AlarmTypeEnum.WORK,
            detail: `[${ticket?.title}] 업무가 [${dto?.workerName}]님에게 할당되었습니다.`,
          });
        }
        ticket.content.workerUid = dto?.workerUid;
        ticket.content.workerName = dto?.workerName;

        // 초기 배정 시 평균 체류 시간 통계 업데이트 (생성 → 배정)
        if (
          isInitialAssignment &&
          dto?.projectUid &&
          ticket?.content?.contentId
        ) {
          this.averageStayTimeService
            .updateAverageStayTimeOnAssignment(
              ticket.content.contentId,
              dto.projectUid,
              new Date(),
            )
            .catch((error) => {
              this.logger.error('평균 체류 시간 통계 업데이트 실패', error);
            });
        }

        // 재배정 시 평균 체류 시간 통계 업데이트 (거절 → 재배정)
        if (isReassignment && dto?.projectUid && ticket?.content?.contentId) {
          // 상태가 이미 WAIT로 변경되었는지 확인
          // 변경되었다면 상태 변경 시점을 종료 시점으로 사용
          let transitionTime = new Date();
          if (ticket.content.status === ContentStatusEnum.WAIT) {
            // 상태 변경 기록이 workerUid 재할당보다 먼저 발생했는지 확인
            const statusChangeHistory =
              await this.historyService.findStatusTransition(
                ticket.content.contentId,
                ContentStatusEnum.REJECT,
                ContentStatusEnum.WAIT,
              );
            if (
              statusChangeHistory &&
              statusChangeHistory.createdDate < transitionTime
            ) {
              // 상태 변경이 먼저 발생했다면 상태 변경 시점을 종료 시점으로 사용
              transitionTime = statusChangeHistory.createdDate;
            }
          }

          this.averageStayTimeService
            .updateAverageStayTimeOnStatusChange(
              ticket.content.contentId,
              dto.projectUid,
              ContentStatusEnum.REJECT,
              ContentStatusEnum.WAIT,
              transitionTime,
            )
            .catch((error) => {
              this.logger.error('평균 체류 시간 통계 업데이트 실패', error);
            });
        }
      }

      // 업무 상태 수정
      if (ticket?.content?.status !== dto?.status && dto?.status) {
        await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CHANGE,
          delayReason:
            dto?.delayReason && dto?.status === ContentStatusEnum.DONE
              ? dto?.delayReason
              : null,
          detail: `업무 상태가 '${ticket?.content?.status}'에서 '${dto?.status}'(으)로 수정되었습니다.`,
          beforeStatus: ticket?.content?.status,
          afterStatus: dto?.status,
          order: ++historyOrder,
          content: ticket?.content,
        });
        if (dto?.status === ContentStatusEnum.DONE) {
          await this.adminAlarmRepository.save({
            projectUid: dto?.projectUid,
            memberUid: createrUid,
            targetId: ticket?.ticketId,
            type: AdminAlarmTypeEnum.DONE,
            detail: `'${ticket?.content?.workerName}'에게 배정한 '${ticket?.title}'의 작업 상태가 done으로 변경되었습니다.`,
          });
        }
        if (dto?.status === ContentStatusEnum.REJECT) {
          await this.adminAlarmRepository.save({
            projectUid: dto?.projectUid,
            memberUid: createrUid,
            targetId: ticket?.ticketId,
            type: AdminAlarmTypeEnum.REJECT,
            detail: `'${ticket?.content?.workerName}'에게 배정한 '${ticket?.title}'의 작업 상태가 reject로 변경되었습니다.`,
          });
        }
        if (
          ticket?.content?.status === ContentStatusEnum.DONE &&
          dto?.status === ContentStatusEnum.REOPEN &&
          ticket?.content?.workerUid
        ) {
          await this.alarmRepository.save({
            projectUid: dto?.projectUid,
            memberUid: ticket?.content?.workerUid,
            targetId: ticket?.ticketId,
            type: AlarmTypeEnum.REOPEN,
            detail: `'${ticket?.title}'의 작업 상태가 reopen으로 변경되었습니다.`,
          });
        } else if (ticket?.content?.workerUid) {
          await this.alarmRepository.save({
            projectUid: dto?.projectUid,
            memberUid: ticket?.content?.workerUid,
            targetId: ticket?.ticketId,
            type: AlarmTypeEnum.STATUS_CHANGE,
            detail: `'${ticket?.title}'의 상태가 [${ticket?.content?.status}] -> [${dto?.status}]로 변경되었습니다.`,
          });
        }
        ticket.content.status = dto?.status;
      }

      // 중요도 수정
      if (ticket?.content?.priority !== dto?.priority && dto?.priority) {
        await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CHANGE,
          detail: `중요도가 '${ticket?.content?.priority}'에서 '${dto?.priority}'(으)로 수정되었습니다.`,
          order: ++historyOrder,
          content: ticket?.content,
        });
        if (ticket?.content?.workerUid) {
          await this.alarmRepository.save({
            projectUid: dto?.projectUid,
            memberUid: ticket?.content?.workerUid,
            targetId: ticket?.ticketId,
            type: AlarmTypeEnum.STATUS_CHANGE,
            detail: `'${ticket?.title}'의 중요도가 [${ticket?.content?.priority}] -> [${dto?.priority}]로 수정되었습니다.`,
          });
        }
        ticket.content.priority = dto?.priority;
      }

      if (ticket?.content?.level !== dto?.level && dto?.level) {
        if (ticket?.content?.workerUid) {
          await this.alarmRepository.save({
            projectUid: dto?.projectUid,
            memberUid: ticket?.content?.workerUid,
            targetId: ticket?.ticketId,
            type: AlarmTypeEnum.STATUS_CHANGE,
            detail: `'${ticket?.title}'의 난이도가 [${ticket?.content?.level}] -> [${dto?.level}]로 수정되었습니다.`,
          });
        }
        ticket.content.level = dto?.level;
      }

      // 업무명 수정
      if (ticket?.content?.title !== dto.title && dto.title) {
        await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CHANGE,
          detail: `업무명이 '${ticket?.content?.title}'에서 '${dto?.title}'(으)로 수정되었습니다.`,
          order: ++historyOrder,
          content: ticket?.content,
        });
        ticket.content.title = dto?.title;
        ticket.title = dto?.title;
      }

      // 선택적 필드 업데이트
      ticket.content.delayReason =
        dto?.delayReason ?? ticket?.content?.delayReason;
      ticket.content.detail = dto?.detail ?? ticket?.content?.detail;
      ticket.part = dto?.part ?? ticket?.part;
      ticket.division = dto?.division ?? ticket?.division;

      // 변경사항 저장
      await this.ticketRepository.save(ticket);
      await this.contentRepository.save(ticket.content);

      // 업데이트된 업무 정보 반환
      return this.getTask(
        user,
        {
          projectUid: dto?.projectUid,
          ticketId: dto?.ticketId,
        },
        true,
      );
    } catch (error) {
      this.logger.error(error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      if (error.errorCode) {
        throw error;
      } else {
        throw new InternalServerErrorException(
          '업무 수정 중 오류가 발생했습니다.',
        );
      }
    }
  }

  /**
   * 이슈 생성
   * @param user 사용자
   * @param dto 이슈 생성 요청 DTO
   * @returns 이슈 생성 성공 여부
   */
  async createIssue(user: User, dto: IssueCreateDto): Promise<IssueDataDto> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    const memberList = await this.userServiceClient
      .send('project.find.member.list.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
        },
      })
      .toPromise();

    const createrUid = project?.memberUid;
    const createrName = userInfo?.name;

    try {
      const ticket = await this.ticketRepository.findOne({
        where: {
          projectUid: dto?.projectUid,
          ticketId: dto?.ticketId,
        },
      });

      if (!ticket) {
        throw new NotFoundException('티켓을 찾을 수 없습니다.');
      }

      const issue = await this.issueRepository.save({
        projectUid: dto?.projectUid,
        ticket: ticket,
        createrUid: createrUid,
        createrName: createrName,
      });

      const content = await this.contentRepository.save({
        projectUid: dto?.projectUid,
        issue: issue,
        createrUid: createrUid,
        createrName: createrName,
        workerUid: dto?.workerUid,
        workerName: dto?.workerName,
        title: dto?.title,
        detail: dto?.detail,
        priority: dto?.priority,
        level: dto?.level,
        status: dto?.status,
      });

      await this.historyRepository.save({
        projectUid: dto?.projectUid,
        createrUid: createrUid,
        createrName: createrName,
        status: HistoryStatusEnum.CREATE,
        detail: `이슈 '${dto?.title}'이(가) 생성되었습니다.`,
        order: 1,
        content: content,
      });

      if (dto?.workerUid) {
        await this.alarmRepository.save({
          projectUid: dto?.projectUid,
          memberUid: dto?.workerUid,
          targetId: issue?.issueId,
          type: AlarmTypeEnum.WORK,
          detail: `'${dto?.title}' 이슈가 '${dto?.workerName}'님에게 할당되었습니다.`,
        });

        // 생성 시 바로 배정된 경우 평균 체류 시간 통계 업데이트 (생성 → 배정)
        if (dto?.projectUid && content?.contentId) {
          this.averageStayTimeService
            .updateAverageStayTimeOnAssignment(
              content.contentId,
              dto.projectUid,
              new Date(),
            )
            .catch((error) => {
              this.logger.error('평균 체류 시간 통계 업데이트 실패', error);
            });
        }
      }
      if (dto?.mentionUserUids) {
        for (const mentionUserUid of dto?.mentionUserUids) {
          const member = memberList.find(
            (member) => member.memberUid === mentionUserUid,
          );
          if (member) {
            const mention = await this.mentionRepository.save({
              projectUid: dto?.projectUid,
              content: content,
              createrUid: createrUid,
              createrName: createrName,
              targetUid: mentionUserUid,
              targetName: member.name,
            });
            if (mention) {
              await this.alarmRepository.save({
                projectUid: dto?.projectUid,
                memberUid: mentionUserUid,
                targetId: issue?.issueId,
                type: AlarmTypeEnum.ISSUE_MENTION,
                detail: `'${dto?.title}' 이슈에서 '${userInfo?.name}'님이 '${member?.name}'님을 멘션했습니다.`,
              });
            }
          }
        }
      }

      return this.getIssue(user, {
        projectUid: dto?.projectUid,
        issueId: issue?.issueId,
      });
    } catch (error) {
      this.logger.error(error);
      if (error.errorCode) {
        throw error;
      } else {
        throw new InternalServerErrorException(
          '이슈 생성 중 오류가 발생했습니다.',
        );
      }
    }
  }

  /**
   * 이슈 조회
   * @param user 사용자
   * @param dto 이슈 조회 요청 DTO
   * @returns 이슈 정보
   */
  async getIssue(user: User, dto: IssueGetOneDto): Promise<IssueDataDto> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    const memberList = await this.userServiceClient
      .send('project.find.member.list.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
        },
      })
      .toPromise();

    try {
      const issue = await this.issueRepository
        .createQueryBuilder('issue')
        .innerJoinAndSelect(
          'issue.ticket',
          'ticket',
          'ticket.isDeleted = false',
        )
        .where('issue.projectUid = :projectUid', {
          projectUid: dto?.projectUid,
        })
        .andWhere('issue.issueId = :issueId', {
          issueId: dto?.issueId,
        })
        .getOne();

      if (!issue) {
        throw new NotFoundException('이슈를 찾을 수 없습니다.');
      }

      const content = await this.contentRepository.findOne({
        where: {
          issue: {
            issueId: dto?.issueId,
          },
        },
      });

      if (!content) {
        throw new NotFoundException('이슈 내용을 찾을 수 없습니다.');
      }

      const historyList = await this.historyRepository.find({
        where: {
          content: { contentId: content.contentId },
        },
        order: {
          order: 'DESC',
        },
      });

      const mentionList = await this.mentionRepository.find({
        where: {
          content: { contentId: content.contentId },
        },
      });

      return {
        projectUid: dto?.projectUid,
        data: {
          issueId: issue.issueId,
          ticketId: issue.ticket.ticketId,
          ticketTitle: issue.ticket.title,
          title: content.title,
          detail: content.detail,
          priority: content.priority,
          level: content.level,
          status: content.status,
          workerUid: content.workerUid,
          workerName: content.workerName,
          memberList,
          mentionUserList: mentionList.map((mention) => ({
            mentionUserUid: mention.targetUid,
            mentionUserName: mention.targetName,
          })),
          issueHistory: historyList.map((history) => ({
            createrUid: history.createrUid,
            createrName: history.createrName,
            status: history.status,
            order: history.order,
            detail: history.detail,
            createdDate: history.createdDate,
          })),
        },
      };
    } catch (error) {
      this.logger.error(error);
      if (error.errorCode) {
        throw error;
      } else {
        throw new InternalServerErrorException(
          '이슈 조회 중 오류가 발생했습니다.',
        );
      }
    }
  }

  /**
   * 이슈 수정
   * @param user 사용자
   * @param dto 이슈 수정 요청 DTO
   * @returns 이슈 수정 성공 여부
   */
  async updateIssue(user: User, dto: IssueUpdateDto): Promise<IssueDataDto> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    const memberList = await this.userServiceClient
      .send('project.find.member.list.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
        },
      })
      .toPromise();

    const createrUid = project?.memberUid;
    const createrName = userInfo?.name;

    try {
      const issue = await this.issueRepository.findOne({
        where: {
          projectUid: dto.projectUid,
          issueId: dto?.issueId,
        },
      });

      if (!issue) {
        throw new NotFoundException('이슈를 찾을 수 없습니다.');
      }

      const content = await this.contentRepository.findOne({
        where: {
          issue: {
            issueId: dto?.issueId,
          },
        },
      });

      if (!content) {
        throw new NotFoundException('이슈 내용을 찾을 수 없습니다.');
      }

      // 수정 기록 생성
      let fastHistory = await this.historyRepository.findOne({
        where: { content: { contentId: content.contentId } },
        order: { order: 'DESC' },
      });
      if (!fastHistory) {
        fastHistory = await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CREATE,
          detail: `이슈 '${content?.title}'이(가) 생성되었습니다.`,
          order: 1,
          content: content,
        });
      }
      let historyOrder = fastHistory.order;

      // 담당자 수정
      if (content.workerUid !== dto.workerUid && dto.workerUid) {
        const isInitialAssignment = !content.workerUid; // 초기 배정 여부
        const isReassignment =
          content.workerUid && content.status === ContentStatusEnum.REJECT; // 재배정 여부 (REJECT 상태에서 workerUid 재할당)

        await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CHANGE,
          detail: `담당자가 '${content?.workerName}'에서 '${dto?.workerName}'(으)로 수정되었습니다.`,
          order: ++historyOrder,
          content: content,
        });
        if (content.workerUid) {
          await this.alarmRepository.save({
            projectUid: dto?.projectUid,
            memberUid: content?.workerUid,
            targetId: issue?.issueId,
            type: AlarmTypeEnum.WORK,
            detail: `[${content?.title}] 이슈가 [${dto?.workerName}]님에게 할당되었습니다.`,
          });
        }
        content.workerUid = dto?.workerUid;
        content.workerName = dto?.workerName;

        // 초기 배정 시 평균 체류 시간 통계 업데이트 (생성 → 배정)
        if (isInitialAssignment && dto?.projectUid && content?.contentId) {
          this.averageStayTimeService
            .updateAverageStayTimeOnAssignment(
              content.contentId,
              dto.projectUid,
              new Date(),
            )
            .catch((error) => {
              this.logger.error('평균 체류 시간 통계 업데이트 실패', error);
            });
        }

        // 재배정 시 평균 체류 시간 통계 업데이트 (거절 → 재배정)
        if (isReassignment && dto?.projectUid && content?.contentId) {
          // 상태가 이미 WAIT로 변경되었는지 확인
          // 변경되었다면 상태 변경 시점을 종료 시점으로 사용
          let transitionTime = new Date();
          if (content.status === ContentStatusEnum.WAIT) {
            // 상태 변경 기록이 workerUid 재할당보다 먼저 발생했는지 확인
            const statusChangeHistory =
              await this.historyService.findStatusTransition(
                content.contentId,
                ContentStatusEnum.REJECT,
                ContentStatusEnum.WAIT,
              );
            if (
              statusChangeHistory &&
              statusChangeHistory.createdDate < transitionTime
            ) {
              // 상태 변경이 먼저 발생했다면 상태 변경 시점을 종료 시점으로 사용
              transitionTime = statusChangeHistory.createdDate;
            }
          }

          this.averageStayTimeService
            .updateAverageStayTimeOnStatusChange(
              content.contentId,
              dto.projectUid,
              ContentStatusEnum.REJECT,
              ContentStatusEnum.WAIT,
              transitionTime,
            )
            .catch((error) => {
              this.logger.error('평균 체류 시간 통계 업데이트 실패', error);
            });
        }
      }

      // 이슈 상태 수정
      if (content?.status !== dto?.status && dto?.status) {
        await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CHANGE,
          detail: `이슈 상태가 '${content?.status}'에서 '${dto?.status}'(으)로 수정되었습니다.`,
          beforeStatus: content?.status,
          afterStatus: dto?.status,
          order: ++historyOrder,
          content: content,
        });
        if (dto?.status === ContentStatusEnum.DONE) {
          await this.adminAlarmRepository.save({
            projectUid: dto?.projectUid,
            memberUid: createrUid,
            targetId: issue?.issueId,
            type: AdminAlarmTypeEnum.DONE,
            detail: `'${content?.workerName}'에게 배정한 '${content?.title}'의 작업 상태가 done으로 변경되었습니다.`,
          });
        }
        if (dto?.status === ContentStatusEnum.REJECT) {
          await this.adminAlarmRepository.save({
            projectUid: dto?.projectUid,
            memberUid: createrUid,
            targetId: issue?.issueId,
            type: AdminAlarmTypeEnum.REJECT,
            detail: `'${content?.workerName}'에게 배정한 '${content?.title}'의 작업 상태가 reject로 변경되었습니다.`,
          });
        }
        if (
          content?.status === ContentStatusEnum.DONE &&
          dto?.status === ContentStatusEnum.REOPEN &&
          content?.workerUid
        ) {
          await this.alarmRepository.save({
            projectUid: dto?.projectUid,
            memberUid: content?.workerUid,
            targetId: issue?.issueId,
            type: AlarmTypeEnum.REOPEN,
            detail: `'${content?.title}'의 작업 상태가 reopen으로 변경되었습니다.`,
          });
        } else if (content?.workerUid) {
          await this.alarmRepository.save({
            projectUid: dto?.projectUid,
            memberUid: content?.workerUid,
            targetId: issue?.issueId,
            type: AlarmTypeEnum.STATUS_CHANGE,
            detail: `'${content?.title}'의 상태가 [${content?.status}] -> [${dto?.status}]로 변경되었습니다.`,
          });
        }
        content.status = dto?.status;
      }

      // 중요도 수정
      if (content.priority !== dto.priority && dto.priority) {
        await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CHANGE,
          detail: `중요도가 '${content?.priority}'에서 '${dto?.priority}'(으)로 수정되었습니다.`,
          order: ++historyOrder,
          content: content,
        });
        if (content.workerUid) {
          await this.alarmRepository.save({
            projectUid: dto?.projectUid,
            memberUid: content?.workerUid,
            targetId: issue?.issueId,
            type: AlarmTypeEnum.STATUS_CHANGE,
            detail: `'${content?.title}'의 중요도가 [${content?.priority}] -> [${dto?.priority}]로 수정되었습니다.`,
          });
        }
        content.priority = dto?.priority;
      }

      if (content.level !== dto.level && dto.level) {
        if (content.workerUid) {
          await this.alarmRepository.save({
            projectUid: dto?.projectUid,
            memberUid: content?.workerUid,
            targetId: issue?.issueId,
            type: AlarmTypeEnum.STATUS_CHANGE,
            detail: `'${content?.title}'의 난이도가 [${content?.level}] -> [${dto?.level}]로 수정되었습니다.`,
          });
        }
        content.level = dto?.level;
      }

      // 이슈 제목 수정
      if (content.title !== dto.title && dto.title) {
        await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CHANGE,
          detail: `이슈 제목이 '${content?.title}'에서 '${dto?.title}'(으)로 수정되었습니다.`,
          order: ++historyOrder,
          content: content,
        });
        content.title = dto?.title;
      }

      // 이슈 멘션 유저 수정
      const oldMentionList = await this.mentionRepository.find({
        where: {
          content: { contentId: content.contentId },
        },
      });

      for (const mention of oldMentionList) {
        if (
          !dto?.mentionUserUids ||
          !dto?.mentionUserUids.includes(mention.targetUid)
        ) {
          await this.mentionRepository.delete(mention.mentionId);
        }
      }

      if (dto?.mentionUserUids) {
        for (const mentionUserUid of dto?.mentionUserUids) {
          const mention = oldMentionList.find(
            (mention) => mention.targetUid === mentionUserUid,
          );
          if (!mention) {
            const member = memberList.find(
              (member) => member.memberUid === mentionUserUid,
            );
            if (member) {
              await this.mentionRepository.save({
                content: content,
                createrUid: createrUid,
                createrName: createrName,
                targetUid: mentionUserUid,
                targetName: member?.name,
              });

              await this.alarmRepository.save({
                projectUid: dto?.projectUid,
                memberUid: mentionUserUid,
                targetId: issue?.issueId,
                type: AlarmTypeEnum.ISSUE_MENTION,
                detail: `'${content?.title}' 이슈에서 '${userInfo?.name}'님이 '${member?.name}'님을 멘션했습니다.`,
              });
            }
          }
        }
      }

      content.detail = dto?.detail ?? content?.detail;

      await this.contentRepository.save(content);

      return this.getIssue(user, {
        projectUid: dto?.projectUid,
        issueId: issue?.issueId,
      });
    } catch (error) {
      this.logger.error(error);
      if (error.errorCode) {
        throw error;
      } else {
        throw new InternalServerErrorException(
          '이슈 수정 중 오류가 발생했습니다.',
        );
      }
    }
  }

  /**
   * 콘텐츠 목록 조회
   * @param user 사용자
   * @param dto 콘텐츠 목록 조회 요청 DTO
   * @returns 콘텐츠 목록
   */
  async getList(user: User, dto: TaskGetListDto): Promise<ContentListDto> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    const memberList = await this.userServiceClient
      .send('project.find.member.list.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
        },
      })
      .toPromise();

    try {
      const tasks = await this.ticketRepository.find({
        where: {
          projectUid: dto?.projectUid,
          isDeleted: false,
        },
        order: {
          createdDate: 'DESC',
        },
      });

      const issues = await this.issueRepository
        .createQueryBuilder('issue')
        .leftJoinAndSelect('issue.ticket', 'ticket', 'ticket.isDeleted = false')
        .where('issue.projectUid = :projectUid', {
          projectUid: dto?.projectUid,
        })
        .andWhere('issue.isDeleted = false')
        .orderBy('issue.createdDate', 'DESC')
        .getMany();

      const contents = await this.contentRepository
        .createQueryBuilder('content')
        .leftJoinAndSelect('content.issue', 'issue', 'issue.isDeleted = false')
        .leftJoinAndSelect(
          'content.ticket',
          'ticket',
          'ticket.isDeleted = false',
        )
        .where('content.projectUid = :projectUid', {
          projectUid: dto?.projectUid,
        })
        .andWhere('content.isDeleted = false')
        .andWhere('(issue.issueId IS NOT NULL OR ticket.ticketId IS NOT NULL)')
        .getMany();

      const taskList = tasks.map((task) => {
        const content = contents.find(
          (content) => content?.ticket?.ticketId === task?.ticketId,
        );

        if (!content) {
          return null;
        }

        return {
          taskId: task.ticketId,
          title: task.title,
          part: task.part,
          division: task.division,
          content: content.detail,
          workerName: content.workerName ?? null,
          workerProfileImage:
            memberList.find((member) => member.memberUid === content.workerUid)
              ?.profileImage ?? null,
          endDate: content.endDate ?? null,
          level: content.level ?? null,
          priority: content.priority ?? null,
          status: content.status,
          createdDate: content.createdDate,
        };
      });

      const issueList = issues.map((issue) => {
        const task = tasks.find(
          (task) => task?.ticketId === issue?.ticket?.ticketId,
        );

        if (!task) {
          return null;
        }

        const content = contents.find(
          (content) => content?.issue?.issueId === issue?.issueId,
        );

        if (!content) {
          return null;
        }

        return {
          issueId: issue?.issueId,
          issueTitle: content?.title,
          title: task?.title,
          part: task?.part,
          division: task?.division,
          content: content.detail,
          workerName: content?.workerName ?? null,
          workerProfileImage:
            memberList.find((member) => member.memberUid === content.workerUid)
              ?.profileImage ?? null,
          level: content?.level ?? null,
          priority: content?.priority ?? null,
          status: content?.status,
          createdDate: content?.createdDate,
        };
      });

      return {
        projectUid: dto?.projectUid,
        taskList: taskList.filter((task) => task !== null),
        issueList: issueList.filter((issue) => issue !== null),
      };
    } catch (error) {
      this.logger.error(error);
      if (error.errorCode) {
        throw error;
      } else {
        throw new InternalServerErrorException(
          '업무 목록 조회 중 오류가 발생했습니다.',
        );
      }
    }
  }

  /**
   * 콘텐츠 상태 수정
   * @param user 사용자
   * @param dto 콘텐츠 상태 수정 요청 DTO
   * @returns 콘텐츠 상태 수정 성공 여부
   */
  async updateStatus(
    user: User,
    dto: ContentUpdateStatusDto,
  ): Promise<boolean> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: dto?.projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    const createrUid = project?.memberUid;
    const createrName = userInfo?.name;

    const authority = await this.authorityRepository.findOne({
      where: {
        projectUid: dto?.projectUid,
        type: AuthorityTypeEnum.TASK_CREATE,
      },
    });

    if (
      !(
        userInfo?.role === ProjectMemberRole.CREATER ||
        userInfo?.role === ProjectMemberRole.LEADER ||
        authority?.level === AuthorityLevelEnum.ALLOW
      )
    ) {
      throw new ForbiddenException('권한이 없습니다.');
    }

    const isOwnAllow =
      authority?.level === AuthorityLevelEnum.OWN_ALLOW || false;

    try {
      let content;
      if (dto?.taskId) {
        content = await this.contentRepository
          .createQueryBuilder('content')
          .innerJoinAndSelect(
            'content.ticket',
            'ticket',
            'ticket.isDeleted = false',
          )
          .where('content.projectUid = :projectUid', {
            projectUid: dto?.projectUid,
          })
          .andWhere('ticket.ticketId = :taskId', {
            taskId: dto?.taskId,
          })
          .andWhere('content.isDeleted = false')
          .getOne();
      } else if (dto?.issueId) {
        content = await this.contentRepository
          .createQueryBuilder('content')
          .innerJoinAndSelect(
            'content.issue',
            'issue',
            'issue.isDeleted = false',
          )
          .where('content.projectUid = :projectUid', {
            projectUid: dto?.projectUid,
          })
          .andWhere('issue.issueId = :issueId', {
            issueId: dto?.issueId,
          })
          .andWhere('content.isDeleted = false')
          .getOne();
      }

      if (!content) {
        throw new NotFoundException('콘텐츠를 찾을 수 없습니다.');
      }

      if (content?.status === dto?.status) {
        throw new BadRequestException('이미 해당 상태입니다.');
      }

      if (isOwnAllow) {
        if (userInfo?.uid !== content?.workerUid) {
          throw new ForbiddenException('권한이 없습니다.');
        }
      }

      // 수정 기록 생성
      let fastHistory = await this.historyRepository.findOne({
        where: { content: { contentId: content.contentId } },
        order: { order: 'DESC' },
      });
      if (!fastHistory) {
        fastHistory = await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CREATE,
          detail: `이슈 '${content?.title}'이(가) 생성되었습니다.`,
          order: 1,
          content: content,
        });
      }
      let historyOrder = fastHistory.order;

      if (content.issue) {
        await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CHANGE,
          detail: `이슈 상태가 '${content?.status}'에서 '${dto?.status}'(으)로 수정되었습니다.`,
          order: ++historyOrder,
          content: content,
        });
      } else if (content.ticket) {
        await this.historyRepository.save({
          projectUid: dto?.projectUid,
          createrUid: createrUid,
          createrName: createrName,
          status: HistoryStatusEnum.CHANGE,
          detail: `업무 상태가 '${content?.status}'에서 '${dto?.status}'(으)로 수정되었습니다.`,
          beforeStatus: content?.status,
          afterStatus: dto?.status,
          order: ++historyOrder,
          content: content,
        });
      }

      if (
        content?.status === ContentStatusEnum.DONE &&
        dto?.status === ContentStatusEnum.REOPEN &&
        content?.workerUid
      ) {
        await this.alarmRepository.save({
          projectUid: dto?.projectUid,
          memberUid: content?.workerUid,
          targetId: content?.issue?.issueId || content?.ticket?.ticketId,
          type: AlarmTypeEnum.REOPEN,
          detail: `'${content?.title}'의 작업 상태가 reopen으로 변경되었습니다.`,
        });
      } else if (content?.workerUid) {
        await this.alarmRepository.save({
          projectUid: dto?.projectUid,
          memberUid: content?.workerUid,
          targetId: content?.issue?.issueId || content?.ticket?.ticketId,
          type: AlarmTypeEnum.STATUS_CHANGE,
          detail: `'${content?.title}'의 상태가 [${content?.status}] -> [${dto?.status}]로 변경되었습니다.`,
        });
      }

      // 변경 전 상태 저장
      const beforeStatus = content.status;

      content.status = dto?.status;

      await this.contentRepository.save(content);

      // 통계 업데이트
      if (dto?.projectUid && content.ticket && content.contentId) {
        // REJECT → WAIT 상태 변경 시, workerUid가 이미 재할당되었는지 확인
        // 재할당되었다면 재할당 시점을 종료 시점으로 사용
        let transitionTime = new Date();
        if (
          beforeStatus === ContentStatusEnum.REJECT &&
          dto.status === ContentStatusEnum.WAIT &&
          content.workerUid
        ) {
          // workerUid 재할당 기록이 상태 변경보다 먼저 발생했는지 확인
          const assignmentHistory =
            await this.historyService.findWorkerAssignmentHistory(
              content.contentId,
            );
          if (
            assignmentHistory &&
            assignmentHistory.createdDate < transitionTime
          ) {
            // 재할당이 먼저 발생했다면 재할당 시점을 종료 시점으로 사용
            transitionTime = assignmentHistory.createdDate;
          }
        }

        this.averageStayTimeService
          .updateAverageStayTimeOnStatusChange(
            content.contentId,
            dto.projectUid,
            beforeStatus, // 변경 전 상태
            dto.status, // 변경 후 상태
            transitionTime,
          )
          .catch((error) => {
            this.logger.error('평균 체류 시간 통계 업데이트 실패', error);
          });
      }

      return true;
    } catch (error) {
      this.logger.error(error);
      if (error.errorCode) {
        throw error;
      } else {
        throw new InternalServerErrorException(
          '콘텐츠 상태 수정 중 오류가 발생했습니다.',
        );
      }
    }
  }

  /**
   * 통계용 데이터 조회
   * @param projectUid 프로젝트 UID
   * @returns 데이터 배열
   */
  public async getContentsForStatistics(projectUid: string): Promise<any[]> {
    return await this.contentRepository
      .createQueryBuilder('content')
      .innerJoinAndSelect(
        'content.ticket',
        'ticket',
        'ticket.isDeleted = false',
      )
      .where('content.projectUid = :projectUid', { projectUid })
      .andWhere('content.isDeleted = false')
      .getMany();
  }
}
