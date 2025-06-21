// ** Typeorm Imports
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

// ** Custom Module Imports
import {
  CustomRepository,
  RequestWbsUpdateDto,
  HistoryStatusEnum,
} from 'common-nestjs';

// ** Dto Imports
import Wbs from '../domain/wbs.entity';
import Ticket from '../../ticket/domain/ticket.entity';
import Content from '../../content/domain/content.entity';
import History from '../../history/domain/history.entity';

@CustomRepository(Wbs)
export default class WbsRepository extends Repository<Wbs> {
  constructor(
    @InjectRepository(Wbs)
    private readonly wbsRepository: Repository<Wbs>,
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    @InjectRepository(Content)
    private readonly contentRepository: Repository<Content>,
    @InjectRepository(History)
    private readonly historyRepository: Repository<History>,
  ) {
    super(
      wbsRepository.target,
      wbsRepository.manager,
      wbsRepository.queryRunner,
    );
  }

  async updateWbs(
    wbs: Wbs,
    projectUid: string,
    createrUid: string,
    createrName: string,
    dto: RequestWbsUpdateDto,
  ) {
    let depth1Order = 1;
    let depth2Order = 1;
    let depth3Order = 1;

    dto.wbs.forEach(async (depth1) => {
      let depth1Ticket;

      if (depth1.ticketId) {
        depth1Ticket = await this.ticketRepository.findOne({
          where: { ticketId: depth1.ticketId },
        });
        if (depth1Ticket) {
          depth1Ticket.title = depth1.title;
          depth1Ticket.order = depth1Order;
          depth1Ticket.parentId = depth1.parentId;
          await this.ticketRepository.save(depth1Ticket);
        } else {
          depth1Ticket = await this.ticketRepository.create({
            wbs: wbs,
            projectUid: dto.projectUid,
            title: depth1.title,
            createrUid: createrUid,
            createrName: createrName,
            order: depth1Order,
          });
        }
      } else {
        depth1Ticket = await this.ticketRepository.create({
          wbs: wbs,
          projectUid: dto.projectUid,
          title: depth1.title,
          createrUid: createrUid,
          createrName: createrName,
          order: depth1Order,
        });
      }

      depth1.children.forEach(async (depth2) => {
        let depth2Ticket;
        if (depth2.ticketId) {
          depth2Ticket = await this.ticketRepository.findOne({
            where: { ticketId: depth2.ticketId },
          });
          if (depth2Ticket) {
            depth2Ticket.title = depth2.title;
            depth2Ticket.order = depth2Order;
            depth2Ticket.parentId = depth1Ticket.ticketId;
            await this.ticketRepository.save(depth2Ticket);
          } else {
            depth2Ticket = await this.ticketRepository.create({
              wbs: wbs,
              projectUid: dto.projectUid,
              title: depth2.title,
              createrUid: createrUid,
              createrName: createrName,
              order: depth2Order,
              parentId: depth1Ticket.ticketId,
            });
          }
        } else {
          depth2Ticket = await this.ticketRepository.create({
            wbs: wbs,
            projectUid: dto.projectUid,
            title: depth2.title,
            createrUid: createrUid,
            createrName: createrName,
            order: depth2Order,
            parentId: depth1Ticket.ticketId,
          });
        }
        depth2.children.forEach(async (depth3) => {
          let depth3Ticket;
          if (depth3.ticketId) {
            depth3Ticket = await this.ticketRepository.findOne({
              where: { ticketId: depth3.ticketId },
            });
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
                  fastHistory = await this.historyRepository.create({
                    projectUid: dto.projectUid,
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
                  await this.historyRepository.create({
                    projectUid: dto.projectUid,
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
                  await this.historyRepository.create({
                    projectUid: dto.projectUid,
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
                  await this.historyRepository.create({
                    projectUid: dto.projectUid,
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
                  await this.historyRepository.create({
                    projectUid: dto.projectUid,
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
                if (content.status !== depth3.status) {
                  await this.historyRepository.create({
                    projectUid: dto.projectUid,
                    createrUid: createrUid,
                    createrName: createrName,
                    status: HistoryStatusEnum.CHANGE,
                    detail: `업무 상태가 '${content.status}'에서 '${depth3.status}'(으)로 수정되었습니다.`,
                    order: ++historyOrder,
                    content: content,
                  });
                  content.status = depth3.status;
                }

                await this.contentRepository.save(content);
              } else {
                const content = await this.contentRepository.create({
                  ticket: depth3Ticket,
                  projectUid: dto.projectUid,
                  createrUid: createrUid,
                  createrName: createrName,
                  title: depth3.title,
                  startDate: depth3.startDate,
                  endDate: depth3.endDate,
                  workerUid: depth3.workerUid,
                  workerName: depth3.workerName,
                  status: depth3.status,
                });
                await this.historyRepository.create({
                  projectUid: dto.projectUid,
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
              await this.ticketRepository.save(depth3Ticket);
            } else {
              depth3Ticket = await this.ticketRepository.create({
                wbs: wbs,
                projectUid: dto.projectUid,
                title: depth3.title,
                createrUid: createrUid,
                createrName: createrName,
                order: depth3Order,
                parentId: depth2Ticket.ticketId,
              });
              await this.historyRepository.create({
                projectUid: dto.projectUid,
                createrUid: createrUid,
                createrName: createrName,
                status: HistoryStatusEnum.CREATE,
                detail: `업무 '${depth3Ticket.title}'이(가) 생성되었습니다.`,
              });
            }
          } else {
            depth3Ticket = await this.ticketRepository.create({
              wbs: wbs,
              projectUid: dto.projectUid,
              title: depth3.title,
              createrUid: createrUid,
              createrName: createrName,
              order: depth3Order,
              parentId: depth2Ticket.ticketId,
            });
          }
          depth3Order++;
        });
        depth3Order = 1;
        depth2Order++;
      });
      depth2Order = 1;
      depth1Order++;
    });
  }
}
