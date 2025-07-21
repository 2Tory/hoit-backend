// ** Nest Imports
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Custom Module Imports
import WbsRepository from '../repository/wbs.repository';
import TemplateRepository from '../../template/repository/template.repository';
import TicketRepository from '../../ticket/repository/ticket.repository';
import AuthorityRepository from '../../authority/repository/authority.repository';
import HistoryRepository from '../../history/repository/history.repository';
import ContentRepository from '../../content/repository/content.repository';

// ** Utils Imports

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
  WbsGetDataDto,
  WbsCreateDataDto,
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
    private readonly contentRepository: ContentRepository,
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
   * WBS 생성
   * @param user 사용자
   * @param dto WBS 생성 요청 DTO
   * @returns WBS 생성 성공 여부
   */
  async createWbs(
    user: User,
    dto: RequestWbsCreateDto,
  ): Promise<WbsCreateDataDto> {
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
        let depth1Order = 1;
        let depth2Order = 1;
        let depth3Order = 1;

        for (const depth1 of templateDescription) {
          const depth1Ticket = await this.ticketRepository.save({
            wbs: wbs,
            projectUid: dto?.projectUid,
            title: depth1.title,
            createrUid: createrUid,
            createrName: createrName,
            order: depth1Order,
            parentId: null,
          });

          for (const depth2 of depth1) {
            const depth2Ticket = await this.ticketRepository.save({
              wbs: wbs,
              projectUid: dto?.projectUid,
              title: depth2.title,
              createrUid: createrUid,
              createrName: createrName,
              order: depth2Order,
              parentId: depth1Ticket.ticketId,
            });

            for (const depth3 of depth2) {
              const ticket = await this.ticketRepository.save({
                wbs: wbs,
                projectUid: dto?.projectUid,
                title: depth3.title,
                createrUid: createrUid,
                createrName: createrName,
                order: depth3Order,
                parentId: depth2Ticket.ticketId,
                part: depth1Ticket.title,
                division: depth2Ticket.title,
              });

              const content = await this.contentRepository.save({
                ticket: ticket,
                projectUid: dto?.projectUid,
                createrUid: createrUid,
                createrName: createrName,
                title: depth3.title,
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
              depth3Order++;
            }
            depth3Order = 1;
            depth2Order++;
          }
          depth2Order = 1;
          depth1Order++;
        }
      }

      return {
        projectUid: wbs.projectUid,
        data: {
          wbsId: wbs.wbsId,
          title: wbs.title,
          createrUid: wbs.createrUid,
          createrName: wbs.createrName,
          createdDate: wbs.createdDate,
        },
      };
    } catch (error) {
      this.logger.error(error);
      throw new InternalServerErrorException(
        'WBS 생성 중 오류가 발생했습니다.',
      );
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
      throw new InternalServerErrorException(
        'WBS 제목 변경 중 오류가 발생했습니다.',
      );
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
  ): Promise<WbsGetDataDto> {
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

      // 모든 티켓 조회하여 parentId 값 확인
      const allTickets = await this.ticketRepository.find({
        where: { wbs: { wbsId: wbs.wbsId } },
        order: { order: 'ASC' },
      });

      // parentId가 null인 티켓만 필터링
      const depth1Tickets = allTickets
        .filter((ticket) => ticket.parentId === null)
        .sort((a, b) => a.order - b.order);

      const wbsData = await Promise.all(
        depth1Tickets.map(async (depth1Ticket) => {
          // depth2 티켓 필터링
          const depth2Tickets = allTickets
            .filter((ticket) => ticket.parentId === depth1Ticket.ticketId)
            .sort((a, b) => a.order - b.order);

          const depth2Data = await Promise.all(
            depth2Tickets.map(async (depth2Ticket) => {
              // depth3 티켓 필터링
              const depth3Tickets = allTickets
                .filter((ticket) => ticket.parentId === depth2Ticket.ticketId)
                .sort((a, b) => a.order - b.order);

              const depth3Data = await Promise.all(
                depth3Tickets.map(async (depth3Ticket) => {
                  const content = await this.contentRepository.findOne({
                    where: { ticket: { ticketId: depth3Ticket.ticketId } },
                  });

                  if (content) {
                    return {
                      ticketId: depth3Ticket.ticketId,
                      contentId: content.contentId,
                      title: depth3Ticket.title,
                      order: depth3Ticket.order,
                      parentId: depth3Ticket.parentId,
                      startDate: content.startDate,
                      endDate: content.endDate,
                      workerUid: content.workerUid,
                      workerName: content.workerName,
                      status: content.status,
                    };
                  }
                  return {
                    ticketId: depth3Ticket.ticketId,
                    contentId: null,
                    title: depth3Ticket.title,
                    order: depth3Ticket.order,
                    parentId: depth3Ticket.parentId,
                    startDate: null,
                    endDate: null,
                    workerUid: null,
                    workerName: null,
                    status: null,
                  };
                }),
              );

              return {
                ticketId: depth2Ticket.ticketId,
                title: depth2Ticket.title,
                order: depth2Ticket.order,
                parentId: depth2Ticket.parentId,
                children: depth3Data.filter((item) => item !== null),
              };
            }),
          );

          return {
            ticketId: depth1Ticket.ticketId,
            title: depth1Ticket.title,
            order: depth1Ticket.order,
            parentId: depth1Ticket.parentId,
            children: depth2Data,
          };
        }),
      );

      return {
        projectUid: dto?.projectUid,
        data: {
          wbsId: wbs.wbsId,
          title: wbs.title,
          wbs: wbsData,
        },
      };
    } catch (error) {
      this.logger.error(error);
      throw new InternalServerErrorException(
        'WBS 조회 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * WBS 수정
   * @param user 사용자
   * @param dto WBS 수정 요청 DTO
   * @returns WBS 수정 성공 여부
   */
  async updateWbs(
    user: User,
    dto: RequestWbsUpdateDto,
  ): Promise<WbsGetDataDto> {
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

    try {
      const wbs = await this.wbsRepository.findOne({
        where: { wbsId: dto?.wbsId },
      });
      if (!wbs) {
        throw new NotFoundException('WBS를 찾을 수 없습니다.');
      }

      let depth1Order = 1;
      let depth2Order = 1;
      let depth3Order = 1;

      for (const depth1 of dto?.wbs) {
        let depth1Ticket;

        if (depth1.ticketId) {
          depth1Ticket = await this.ticketRepository.findOne({
            where: { ticketId: depth1.ticketId },
          });
        }

        if (depth1Ticket) {
          depth1Ticket.title = depth1.title;
          depth1Ticket.order = depth1Order;
          depth1Ticket.parentId = depth1.parentId;
          await this.ticketRepository.save(depth1Ticket);
        } else {
          depth1Ticket = await this.ticketRepository.save({
            wbs: wbs,
            projectUid: dto?.projectUid,
            title: depth1.title,
            createrUid: createrUid,
            createrName: createrName,
            order: depth1Order,
            parentId: null,
          });
        }

        for (const depth2 of depth1.children) {
          let depth2Ticket;
          if (depth2.ticketId) {
            depth2Ticket = await this.ticketRepository.findOne({
              where: { ticketId: depth2.ticketId },
            });
          }

          if (depth2Ticket) {
            depth2Ticket.title = depth2.title;
            depth2Ticket.order = depth2Order;
            depth2Ticket.parentId = depth1Ticket.ticketId;
            await this.ticketRepository.save(depth2Ticket);
          } else {
            depth2Ticket = await this.ticketRepository.save({
              wbs: wbs,
              projectUid: dto?.projectUid,
              title: depth2.title,
              createrUid: createrUid,
              createrName: createrName,
              order: depth2Order,
              parentId: depth1Ticket.ticketId,
            });
          }

          for (const depth3 of depth2.children) {
            let depth3Ticket;
            if (depth3.ticketId) {
              depth3Ticket = await this.ticketRepository.findOne({
                where: { ticketId: depth3.ticketId },
              });
            }

            if (depth3Ticket) {
              const content = await this.contentRepository.findOne({
                where: { ticket: depth3Ticket },
              });
              if (content) {
                let fastHistory = await this.historyRepository.findOne({
                  where: { content: content },
                  order: { order: 'DESC' },
                });
                if (!fastHistory) {
                  fastHistory = await this.historyRepository.save({
                    projectUid: dto?.projectUid,
                    createrUid: createrUid,
                    createrName: createrName,
                    status: HistoryStatusEnum.CREATE,
                    detail: `업무 '${depth3Ticket.title}'이(가) 생성되었습니다.`,
                    order: 1,
                    content: content,
                  });
                }
                let historyOrder = fastHistory.order;
                if (content.title !== depth3.title) {
                  await this.historyRepository.save({
                    projectUid: dto?.projectUid,
                    createrUid: createrUid,
                    createrName: createrName,
                    status: HistoryStatusEnum.CHANGE,
                    detail: `업무명이 '${content.title}'에서 '${depth3.title}'(으)로 수정되었습니다.`,
                    order: ++historyOrder,
                    content: content,
                  });
                  content.title = depth3.title;
                }
                if (content.startDate !== depth3.startDate) {
                  await this.historyRepository.save({
                    projectUid: dto?.projectUid,
                    createrUid: createrUid,
                    createrName: createrName,
                    status: HistoryStatusEnum.CHANGE,
                    detail: `시작일이 '${content.startDate}'에서 '${depth3.startDate}'(으)로 수정되었습니다.`,
                    order: ++historyOrder,
                    content: content,
                  });
                  content.startDate = depth3.startDate;
                }
                if (content.endDate !== depth3.endDate) {
                  await this.historyRepository.save({
                    projectUid: dto?.projectUid,
                    createrUid: createrUid,
                    createrName: createrName,
                    status: HistoryStatusEnum.CHANGE,
                    detail: `종료일이 '${content.endDate}'에서 '${depth3.endDate}'(으)로 수정되었습니다.`,
                    order: ++historyOrder,
                    content: content,
                  });
                  content.endDate = depth3.endDate;
                }
                if (content.workerUid !== depth3.workerUid) {
                  await this.historyRepository.save({
                    projectUid: dto?.projectUid,
                    createrUid: createrUid,
                    createrName: createrName,
                    status: HistoryStatusEnum.CHANGE,
                    detail: `담당자가 '${content.workerName}'에서 '${depth3.workerName}'(으)로 수정되었습니다.`,
                    order: ++historyOrder,
                    content: content,
                  });
                  content.workerUid = depth3.workerUid;
                  content.workerName = depth3.workerName;
                }
                if (content.status !== ContentStatusEnum[depth3.status]) {
                  await this.historyRepository.save({
                    projectUid: dto?.projectUid,
                    createrUid: createrUid,
                    createrName: createrName,
                    status: HistoryStatusEnum.CHANGE,
                    detail: `업무 상태가 '${content.status}'에서 '${depth3.status}'(으)로 수정되었습니다.`,
                    order: ++historyOrder,
                    content: content,
                  });
                  content.status = ContentStatusEnum[depth3.status];
                }

                await this.contentRepository.save(content);
              } else {
                const content = await this.contentRepository.save({
                  ticket: depth3Ticket,
                  projectUid: dto?.projectUid,
                  createrUid: createrUid,
                  createrName: createrName,
                  title: depth3.title,
                  startDate: depth3.startDate,
                  endDate: depth3.endDate,
                  workerUid: depth3.workerUid,
                  workerName: depth3.workerName,
                  status: ContentStatusEnum[depth3.status],
                });
                await this.historyRepository.save({
                  projectUid: dto?.projectUid,
                  createrUid: createrUid,
                  createrName: createrName,
                  status: HistoryStatusEnum.CREATE,
                  detail: `업무 '${depth3Ticket.title}'이(가) 생성되었습니다.`,
                  order: 1,
                  content: content,
                });
              }
              depth3Ticket.title = depth3.title;
              depth3Ticket.order = depth3Order;
              depth3Ticket.parentId = depth2Ticket.ticketId;
              depth3Ticket.part = depth1Ticket.title;
              depth3Ticket.division = depth2Ticket.title;
              await this.ticketRepository.save(depth3Ticket);
            } else {
              depth3Ticket = await this.ticketRepository.save({
                wbs: wbs,
                projectUid: dto?.projectUid,
                title: depth3.title,
                createrUid: createrUid,
                createrName: createrName,
                order: depth3Order,
                parentId: depth2Ticket.ticketId,
              });

              const content = await this.contentRepository.save({
                ticket: depth3Ticket,
                projectUid: dto?.projectUid,
                createrUid: createrUid,
                createrName: createrName,
                title: depth3.title,
                startDate: depth3.startDate,
                endDate: depth3.endDate,
                workerUid: depth3.workerUid,
                workerName: depth3.workerName,
                status: ContentStatusEnum[depth3.status],
              });
              await this.historyRepository.save({
                projectUid: dto?.projectUid,
                createrUid: createrUid,
                createrName: createrName,
                status: HistoryStatusEnum.CREATE,
                detail: `업무 '${depth3Ticket.title}'이(가) 생성되었습니다.`,
                order: 1,
                content: content,
              });
            }
            depth3Order++;
          }
          depth3Order = 1;
          depth2Order++;
        }
        depth2Order = 1;
        depth1Order++;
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
      throw new InternalServerErrorException(
        'WBS 수정 중 오류가 발생했습니다.',
      );
    }
  }
}
