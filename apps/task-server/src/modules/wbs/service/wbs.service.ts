// ** Nest Imports
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Custom Module Imports
import WbsRepository from '../repository/wbs.repository';
import TemplateRepository from '../../template/repository/template.repository';
import TicketRepository from '../../ticket/repository/ticket.repository';
import AuthorityRepository from '../../authority/repository/authority.repository';
import HistoryRepository from '../../history/repository/history.repository';
import HistoryService from '../../history/service/history.service';
import ContentRepository from '../../content/repository/content.repository';
import AverageStayTimeService from '../../dashboard/service/average.stay.time.service';
import DelayHeatmapRepository from '../../dashboard/repository/delayheatmap.repository';
import TaskChartRepository from '../../dashboard/repository/taskchart.repository';

// ** Utils Imports
import dayjs from 'dayjs';
import _ from 'lodash';
import { Not, In } from 'typeorm';

// ** Dto Imports
import {
  ForbiddenException,
  HistoryStatusEnum,
  InternalServerErrorException,
  NotFoundException,
  ProjectMemberRole,
  RequestWbsChangeNameDto,
  RequestWbsCreateDto,
  RequestWbsUpdateDto,
  User,
  WbsChangeNameDto,
  WbsGetRequestDto,
  ContentStatusEnum,
  WbsGetDto,
  WbsCreateDto,
} from 'common-nestjs';
@Injectable()
export default class WbsService {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
    private readonly wbsRepository: WbsRepository,
    private readonly templateRepository: TemplateRepository,
    private readonly ticketRepository: TicketRepository,
    private readonly authorityRepository: AuthorityRepository,
    private readonly historyRepository: HistoryRepository,
    private readonly historyService: HistoryService,
    private readonly contentRepository: ContentRepository,
    private readonly averageStayTimeService: AverageStayTimeService,
    private readonly delayHeatmapRepository: DelayHeatmapRepository,
    private readonly taskChartRepository: TaskChartRepository,
  ) {}

  private logger = new Logger(WbsService.name);

  /**
   * WBS 전체 리스트 조회
   */
  public async findAll() {
    const where: any = { isDeleted: false };
    const wbs = await this.wbsRepository.find({
      where,
      order: {
        createdDate: 'DESC',
      },
    });

    return wbs.map((wbs) => {
      return {
        wbsId: wbs.wbsId,
        title: wbs.title,
        projectUid: wbs.projectUid,
        createrUid: wbs.createrUid,
        createdDate: wbs.createdDate,
      };
    });
  }

  /**
   * 프로젝트 WBS 리스트 조회
   */
  public async findAllByProject(projectUid: string) {
    const where: any = { projectUid: projectUid, isDeleted: false };
    const wbs = await this.wbsRepository.find({
      where,
      order: {
        createdDate: 'DESC',
      },
    });

    return wbs.map((wbs) => {
      return {
        wbsId: wbs.wbsId,
        title: wbs.title,
        projectUid: wbs.projectUid,
        createrUid: wbs.createrUid,
        createdDate: wbs.createdDate,
      };
    });
  }

  /**
   * WBS 생성
   * @param user 사용자
   * @param dto WBS 생성 요청 DTO
   * @returns WBS 생성 성공 여부
   */
  async createWbs(user: User, dto: RequestWbsCreateDto): Promise<WbsCreateDto> {
    try {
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

      if (
        !(
          userInfo?.role === ProjectMemberRole.CREATER ||
          userInfo?.role === ProjectMemberRole.LEADER
        )
      ) {
        throw new ForbiddenException('권한이 없습니다.');
      }

      const wbs = await this.wbsRepository.save({
        projectUid: dto?.projectUid,
        createrUid: createrUid,
        createrName: createrName,
        title: '기본 WBS',
        isDeleted: false,
      });

      // 템플릿 사용 유무 확인
      if (dto?.templateId) {
        const template = await this.templateRepository.findOne({
          where: { templateId: dto?.templateId },
        });
        if (!template) {
          throw new NotFoundException('템플릿을 찾을 수 없습니다.');
        }
        // 템플릿 내용 으로 티켓 생성
        const templateDescription = JSON.parse(template.description);

        let order = 1;

        for (const data of templateDescription.wbs) {
          const ticket = await this.ticketRepository.save({
            wbs: wbs,
            projectUid: dto?.projectUid,
            title: data.title,
            createrUid: createrUid,
            createrName: createrName,
            order: order,
            part: data.part,
            division: data.division,
          });

          const content = await this.contentRepository.save({
            ticket: ticket,
            projectUid: dto?.projectUid,
            createrUid: createrUid,
            createrName: createrName,
            title: data.title,
          });

          await this.historyRepository.save({
            projectUid: dto?.projectUid,
            createrUid: createrUid,
            createrName: createrName,
            status: HistoryStatusEnum.CREATE,
            detail: `업무 '${ticket.title}'이(가) 생성되었습니다.`,
            order: 1,
            content: content,
          });
          order++;
        }
      }

      return {
        projectUid: wbs.projectUid,
        wbsId: wbs.wbsId,
        title: wbs.title,
        createrUid: wbs.createrUid,
        createrName: wbs.createrName,
        createdDate: wbs.createdDate,
      };
    } catch (error) {
      this.logger.error(error);
      if (error.errorCode) {
        throw error;
      } else {
        throw new InternalServerErrorException(
          'WBS 생성 중 오류가 발생했습니다.',
        );
      }
    }
  }

  /**
   * WBS 제목 변경
   * @param user 사용자
   * @param dto WBS 제목 변경 요청 DTO
   * @returns WBS 제목 변경 성공 여부
   */
  async changeWbsTitle(
    user: User,
    dto: RequestWbsChangeNameDto,
  ): Promise<WbsChangeNameDto> {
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
          projectUid: dto.projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    // userInfo.uid가 없을 경우 project.memberUid 사용
    const createrUid = project?.memberUid;
    const createrName = userInfo?.name;

    if (
      !(
        userInfo?.role === ProjectMemberRole.CREATER ||
        userInfo?.role === ProjectMemberRole.LEADER
      )
    ) {
      throw new ForbiddenException('권한이 없습니다.');
    }

    // wbs 제목 변경
    try {
      const wbs = await this.wbsRepository.findOne({
        where: { wbsId: dto?.wbsId },
      });
      if (!wbs) {
        throw new NotFoundException('WBS를 찾을 수 없습니다.');
      }
      wbs.title = dto?.title;
      await this.wbsRepository.save(wbs);
      return {
        projectUid: wbs.projectUid,
        wbsId: wbs.wbsId,
        title: wbs.title,
      };
    } catch (error) {
      this.logger.error(error);
      if (error.errorCode) {
        throw error;
      } else {
        throw new InternalServerErrorException(
          'WBS 제목 변경 중 오류가 발생했습니다.',
        );
      }
    }
  }

  /**
   * WBS 조회
   * @param user 사용자
   * @param dto WBS 조회 요청 DTO
   * @param isInternal 내부 호출 여부
   * @returns WBS 정보
   */
  async getWbs(
    user: User,
    dto: WbsGetRequestDto,
    isInternal: boolean = false,
  ): Promise<WbsGetDto> {
    if (!isInternal) {
      const project = await this.userServiceClient
        .send('project.find.one.internal', {
          user,
          dto: {
            projectUid: dto?.projectUid,
          },
        })
        .toPromise();

      if (!project) {
        throw new NotFoundException('프로젝트 멤버가 아닙니다.');
      }
    }

    // wbs 조회
    try {
      const wbs = await this.wbsRepository.findOne({
        where: { wbsId: dto?.wbsId },
      });
      if (!wbs) {
        throw new NotFoundException('WBS를 찾을 수 없습니다.');
      }

      // 모든 티켓 조회
      const ticketList = await this.ticketRepository.find({
        where: { wbs: { wbsId: wbs.wbsId }, isDeleted: false },
        order: { order: 'ASC' },
      });

      const wbsData = await Promise.all(
        ticketList.map(async (ticket) => {
          const content = await this.contentRepository.findOne({
            where: { ticket: { ticketId: ticket.ticketId } },
          });

          return {
            ticketId: ticket.ticketId,
            contentId: content?.contentId || null,
            title: ticket.title,
            order: ticket.order,
            part: ticket.part,
            division: ticket.division,
            startDate: content?.startDate || null,
            endDate: content?.endDate || null,
            workerUid: content?.workerUid || null,
            workerName: content?.workerName || null,
            status: content?.status || null,
          };
        }),
      );

      return {
        projectUid: dto?.projectUid,
        wbsId: wbs.wbsId,
        title: wbs.title,
        wbs: wbsData,
      };
    } catch (error) {
      this.logger.error(error);
      if (error.errorCode) {
        throw error;
      } else {
        throw new InternalServerErrorException(
          'WBS 조회 중 오류가 발생했습니다.',
        );
      }
    }
  }

  /**
   * WBS 수정
   * @param user 사용자
   * @param dto WBS 수정 요청 DTO
   * @returns WBS 수정 성공 여부
   */
  async updateWbs(user: User, dto: RequestWbsUpdateDto): Promise<WbsGetDto> {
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

    // userInfo.uid가 없을 경우 project.memberUid 사용
    const createrUid = project?.memberUid;
    const createrName = userInfo?.name;

    if (
      !(
        userInfo?.role === ProjectMemberRole.CREATER ||
        userInfo?.role === ProjectMemberRole.LEADER
      )
    ) {
      throw new ForbiddenException('권한이 없습니다.');
    }

    const memberList = await this.userServiceClient
      .send('project.find.member.list.internal', {
        user,
        dto: { projectUid: dto?.projectUid },
      })
      .toPromise();

    try {
      const wbs = await this.wbsRepository.findOne({
        where: { wbsId: dto?.wbsId },
      });
      if (!wbs) {
        throw new NotFoundException('WBS를 찾을 수 없습니다.');
      }

      // 티켓 삭제
      await this.ticketRepository.update(
        { wbs: { wbsId: dto?.wbsId } },
        { isDeleted: true },
      );

      let ticketOrder = 1;

      // 중복 티켓 제거
      const uniqueTickets = dto?.wbs.filter((ticket, index, self) => {
        if (!ticket.ticketId) return true; // ticketId가 없으면 중복 체크 불필요
        return (
          index ===
          self.findIndex((t) => t.ticketId && t.ticketId === ticket.ticketId)
        );
      });

      // 티켓 수정(ticketId가 있는 경우 수정(isDeleted: false), 없는 경우 생성)
      for (const ticket of uniqueTickets) {
        let ticketData;
        if (ticket.ticketId) {
          ticketData = await this.ticketRepository.findOne({
            where: { ticketId: ticket.ticketId },
          });

          if (ticketData) {
            // 모든 티켓을 isDeleted: true로 설정한 후이므로 Content도 isDeleted 조건 없이 조회
            const content = await this.contentRepository.findOne({
              where: { ticket: { ticketId: ticket.ticketId } },
            });

            if (content) {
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
                  detail: `업무 '${ticketData.title}'이(가) 생성되었습니다.`,
                  order: 1,
                  content: content,
                });
              }

              let historyOrder = fastHistory.order;

              if (content.title !== ticket.title) {
                await this.historyRepository.save({
                  projectUid: dto?.projectUid,
                  createrUid: createrUid,
                  createrName: createrName,
                  status: HistoryStatusEnum.CHANGE,
                  detail: `업무명이 '${content.title}'에서 '${ticket.title}'(으)로 수정되었습니다.`,
                  order: ++historyOrder,
                  content: content,
                });
                content.title = ticket.title;
              }

              if (
                ticket.startDate &&
                dayjs(content.startDate).format('YYYY-MM-DD') !==
                  dayjs(ticket.startDate).format('YYYY-MM-DD')
              ) {
                await this.historyRepository.save({
                  projectUid: dto?.projectUid,
                  createrUid: createrUid,
                  createrName: createrName,
                  status: HistoryStatusEnum.CHANGE,
                  detail: `시작일이 '${dayjs(content.startDate).format(
                    'YYYY-MM-DD',
                  )}'에서 '${dayjs(ticket.startDate).format(
                    'YYYY-MM-DD',
                  )}'(으)로 수정되었습니다.`,
                  order: ++historyOrder,
                  content: content,
                });
                content.startDate = ticket.startDate;
              }

              if (
                ticket.endDate &&
                dayjs(content.endDate).format('YYYY-MM-DD') !==
                  dayjs(ticket.endDate).format('YYYY-MM-DD')
              ) {
                await this.historyRepository.save({
                  projectUid: dto?.projectUid,
                  createrUid: createrUid,
                  createrName: createrName,
                  status: HistoryStatusEnum.CHANGE,
                  detail: `종료일이 '${dayjs(content.endDate).format(
                    'YYYY-MM-DD',
                  )}'에서 '${dayjs(ticket.endDate).format(
                    'YYYY-MM-DD',
                  )}'(으)로 수정되었습니다.`,
                  order: ++historyOrder,
                  content: content,
                });
                content.endDate = ticket.endDate;
              }

              if (ticket.workerUid && content.workerUid !== ticket.workerUid) {
                const isInitialAssignment = !content.workerUid; // 초기 배정 여부
                const isReassignment =
                  content.workerUid &&
                  content.status === ContentStatusEnum.REJECT; // 재배정 여부 (REJECT 상태에서 workerUid 재할당)

                await this.historyRepository.save({
                  projectUid: dto?.projectUid,
                  createrUid: createrUid,
                  createrName: createrName,
                  status: HistoryStatusEnum.CHANGE,
                  detail: `담당자가 '${content.workerName}'에서 '${ticket.workerName}'(으)로 수정되었습니다.`,
                  order: ++historyOrder,
                  content: content,
                });
                content.workerUid = ticket.workerUid;
                content.workerName = ticket.workerName;

                // 초기 배정 시 평균 체류 시간 통계 업데이트 (생성 → 배정)
                if (
                  isInitialAssignment &&
                  dto?.projectUid &&
                  content?.contentId
                ) {
                  this.averageStayTimeService
                    .updateAverageStayTimeOnAssignment(
                      content.contentId,
                      dto.projectUid,
                      new Date(),
                    )
                    .catch((error) => {
                      this.logger.error(
                        '평균 체류 시간 통계 업데이트 실패',
                        error,
                      );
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
                      this.logger.error(
                        '평균 체류 시간 통계 업데이트 실패',
                        error,
                      );
                    });
                }
              }

              if (ticket.status && content.status !== ticket.status) {
                await this.historyRepository.save({
                  projectUid: dto?.projectUid,
                  createrUid: createrUid,
                  createrName: createrName,
                  status: HistoryStatusEnum.CHANGE,
                  detail: `업무 상태가 '${content.status}'에서 '${ticket.status}'(으)로 수정되었습니다.`,
                  order: ++historyOrder,
                  content: content,
                });
                content.status = ticket.status;
              }

              await this.contentRepository.save(content);
            } else {
              // ticketId가 있지만 Content를 찾지 못한 경우 새로 생성
              await this.createContentWithHistory(
                ticketData,
                ticket,
                dto,
                createrUid,
                createrName,
              );
            }
            ticketData.title = ticket.title;
            ticketData.order = ticketOrder;
            ticketData.part = ticket.part;
            ticketData.division = ticket.division;
            ticketData.isDeleted = false;
            await this.ticketRepository.save(ticketData);
          } else {
            ticketData = await this.ticketRepository.save({
              wbs: wbs,
              projectUid: dto?.projectUid,
              title: ticket.title,
              part: ticket.part,
              division: ticket.division,
              createrUid: createrUid,
              createrName: createrName,
              order: ticketOrder,
            });

            await this.createContentWithHistory(
              ticketData,
              ticket,
              dto,
              createrUid,
              createrName,
            );
          }
        } else {
          ticketData = await this.ticketRepository.save({
            wbs: wbs,
            projectUid: dto?.projectUid,
            title: ticket.title,
            part: ticket.part,
            division: ticket.division,
            createrUid: createrUid,
            createrName: createrName,
            order: ticketOrder,
          });

          await this.createContentWithHistory(
            ticketData,
            ticket,
            dto,
            createrUid,
            createrName,
          );
        }
        ticketOrder++;
      }

      const partList = _.chain(uniqueTickets)
        .map('part')
        .filter((part) => part !== null && part !== undefined && part !== '')
        .uniq()
        .value();

      if (partList.length > 0) {
        await this.delayHeatmapRepository.delete({
          projectUid: dto?.projectUid,
          part: Not(In(partList)),
        });

        await this.taskChartRepository.delete({
          projectUid: dto?.projectUid,
          part: Not(In(partList)),
        });
      }

      const wbsData = await this.getWbs(
        user,
        {
          projectUid: dto?.projectUid,
          wbsId: dto?.wbsId,
        },
        true,
      );

      return wbsData;
    } catch (error) {
      this.logger.error(error);
      if (error.errorCode) {
        throw error;
      } else {
        throw new InternalServerErrorException(
          'WBS 수정 중 오류가 발생했습니다.',
        );
      }
    }
  }

  /**
   * Content 생성 및 초기 설정 (History, 평균 체류 시간 통계 포함)
   * @param ticketData 티켓 데이터
   * @param ticket 티켓 DTO
   * @param dto WBS 수정 요청 DTO
   * @param createrUid 생성자 UID
   * @param createrName 생성자 이름
   * @returns 생성된 Content
   */
  private async createContentWithHistory(
    ticketData: any,
    ticket: any,
    dto: RequestWbsUpdateDto,
    createrUid: string,
    createrName: string,
  ): Promise<any> {
    const content = await this.contentRepository.save({
      ticket: ticketData,
      projectUid: dto?.projectUid,
      createrUid: createrUid,
      createrName: createrName,
      title: ticket.title,
      startDate: ticket.startDate,
      endDate: ticket.endDate,
      workerUid: ticket.workerUid,
      workerName: ticket.workerName,
      status: ticket.status,
    });

    await this.historyRepository.save({
      projectUid: dto?.projectUid,
      createrUid: createrUid,
      createrName: createrName,
      status: HistoryStatusEnum.CREATE,
      detail: `업무 '${ticketData.title}'이(가) 생성되었습니다.`,
      order: 1,
      content: content,
    });

    // 생성 시 바로 배정된 경우 평균 체류 시간 통계 업데이트 (생성 → 배정)
    if (ticket.workerUid && dto?.projectUid && content?.contentId) {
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

    return content;
  }
}
