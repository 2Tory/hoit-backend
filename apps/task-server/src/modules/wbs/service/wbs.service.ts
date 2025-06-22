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
  WbsCreateDto,
  WbsGetDto,
  WbsGetRequestDto,
} from 'common-nestjs';
import Wbs from '../domain/wbs.entity';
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
   */
  async createWbs(user: User, dto: RequestWbsCreateDto): Promise<WbsCreateDto> {
    try {
      const project = await this.userServiceClient
        .send('project.find.one.internal', {
          user,
          dto: {
            projectUid: dto.projectUid,
          },
        })
        .toPromise();

      console.log(project);

      if (!project) {
        throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
      }

      const userInfo = await this.userServiceClient
        .send('project.find.member.role.internal', {
          user,
          dto: {
            projectUid: dto.projectUid,
            memberUid: project.memberUid,
          },
        })
        .toPromise();

      console.log(userInfo);

      if (!userInfo) {
        throw new NotFoundException('멤버를 찾을 수 없습니다.');
      }

      if (
        !(
          userInfo.role === ProjectMemberRole.CREATER ||
          userInfo.role === ProjectMemberRole.LEADER
        )
      ) {
        throw new ForbiddenException('권한이 없습니다.');
      }

      // wbs 생성
      const wbs = await this.wbsRepository.create({
        projectUid: dto.projectUid,
        createrUid: project.memberUid,
        createrName: userInfo.name,
        title: '기본 WBS',
      });

      // 템플릿 사용 유무 확인
      if (dto.templateId) {
        const template = await this.templateRepository.findOne({
          where: { templateId: dto.templateId },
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
          const depth1Ticket = await this.ticketRepository.create({
            wbs: wbs,
            projectUid: dto.projectUid,
            title: depth1.name,
            createrUid: project.memberUid,
            createrName: userInfo.name,
            order: depth1Order,
          });

          for (const depth2 of depth1) {
            const depth2Ticket = await this.ticketRepository.create({
              wbs: wbs,
              projectUid: dto.projectUid,
              title: depth2.name,
              createrUid: project.memberUid,
              createrName: userInfo.name,
              order: depth2Order,
              parentId: depth1Ticket.ticketId,
            });

            for (const depth3 of depth2) {
              const ticket = await this.ticketRepository.create({
                wbs: wbs,
                projectUid: dto.projectUid,
                title: depth3.name,
                createrUid: project.memberUid,
                createrName: userInfo.name,
                order: depth3Order,
                parentId: depth2Ticket.ticketId,
              });

              const content = await this.contentRepository.create({
                ticket: ticket,
                projectUid: dto.projectUid,
                createrUid: project.memberUid,
                createrName: userInfo.name,
                title: depth3.name,
              });

              await this.historyRepository.create({
                projectUid: dto.projectUid,
                createrUid: project.memberUid,
                createrName: userInfo.name,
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
        wbsId: wbs.wbsId,
        title: wbs.title,
        projectUid: wbs.projectUid,
        createrUid: wbs.createrUid,
        createrName: wbs.createrName,
        createdDate: wbs.createdDate,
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
   */
  async changeWbsTitle(
    user: User,
    dto: RequestWbsChangeNameDto,
  ): Promise<WbsChangeNameDto> {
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
          projectUid: dto.projectUid,
          memberUid: project.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    if (
      !(
        userInfo.role === ProjectMemberRole.CREATER ||
        userInfo.role === ProjectMemberRole.LEADER
      )
    ) {
      throw new ForbiddenException('권한이 없습니다.');
    }

    // wbs 제목 변경
    try {
      const wbs = await this.wbsRepository.findOne({
        where: { wbsId: dto.wbsId },
      });
      if (!wbs) {
        throw new NotFoundException('WBS를 찾을 수 없습니다.');
      }
      wbs.title = dto.title;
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
            projectUid: dto.projectUid,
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
        where: { wbsId: dto.wbsId },
      });
      if (!wbs) {
        throw new NotFoundException('WBS를 찾을 수 없습니다.');
      }

      const depth1Tickets = await this.ticketRepository.find({
        where: { wbs: wbs, parentId: null },
        order: { order: 'ASC' },
      });

      const wbsData = await Promise.all(
        depth1Tickets.map(async (depth1Ticket) => {
          const depth2Tickets = await this.ticketRepository.find({
            where: { wbs: wbs, parentId: depth1Ticket.ticketId },
            order: { order: 'ASC' },
          });

          const depth2Data = await Promise.all(
            depth2Tickets.map(async (depth2Ticket) => {
              const depth3Tickets = await this.ticketRepository.find({
                where: { wbs: wbs, parentId: depth2Ticket.ticketId },
                order: { order: 'ASC' },
              });

              const depth3Data = await Promise.all(
                depth3Tickets.map(async (depth3Ticket) => {
                  const content = await this.contentRepository.findOne({
                    where: { ticket: depth3Ticket },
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
                  return null;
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
        wbsId: wbs.wbsId,
        title: wbs.title,
        wbs: wbsData,
      };
    } catch (error) {
      this.logger.error(error);
      throw new InternalServerErrorException(
        'WBS 조회 중 오류가 발생했습니다.',
      );
    }
  }

  async updateWbs(user: User, dto: RequestWbsUpdateDto): Promise<WbsGetDto> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: dto.projectUid,
        },
      })
      .toPromise();

    console.log(project);

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: dto.projectUid,
          memberUid: project.memberUid,
        },
      })
      .toPromise();

    console.log(userInfo);

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    if (
      !(
        userInfo.role === ProjectMemberRole.CREATER ||
        userInfo.role === ProjectMemberRole.LEADER
      )
    ) {
      throw new ForbiddenException('권한이 없습니다.');
    }

    try {
      const wbs = await this.wbsRepository.findOne({
        where: { wbsId: dto.wbsId },
      });
      if (!wbs) {
        throw new NotFoundException('WBS를 찾을 수 없습니다.');
      }
      await this.wbsRepository.updateWbs(
        wbs,
        dto.projectUid,
        userInfo.uid,
        userInfo.name,
        dto,
      );
      return await this.getWbs(
        user,
        {
          projectUid: dto.projectUid,
          wbsId: dto.wbsId,
        },
        true,
      );
    } catch (error) {
      this.logger.error(error);
      throw new InternalServerErrorException(
        'WBS 수정 중 오류가 발생했습니다.',
      );
    }
  }
}
