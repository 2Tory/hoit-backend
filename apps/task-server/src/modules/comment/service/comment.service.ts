// ** Nest Imports
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Custom Module Imports
import CommentRepository from '../repository/comment.repository';
import TicketRepository from '../../ticket/repository/ticket.repository';
import IssueRepository from '../../issue/repository/issue.repository';
import ContentRepository from '../../content/repository/content.repository';
import MentionRepository from '../../mention/repository/mention.repository';
import AlarmRepository from '../../alarm/repository/alarm.repository';
import {
  BadRequestException,
  CommentCreateDto,
  InternalServerErrorException,
  NotFoundException,
  User,
  AlarmTypeEnum,
  CommentGetDto,
  CommentDataDto,
} from 'common-nestjs';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class CommentService {
  constructor(
    private readonly commentRepository: CommentRepository,
    private readonly ticketRepository: TicketRepository,
    private readonly issueRepository: IssueRepository,
    private readonly contentRepository: ContentRepository,
    private readonly mentionRepository: MentionRepository,
    private readonly alarmRepository: AlarmRepository,
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  private logger = new Logger(CommentService.name);

  /**
   * 댓글 생성
   * @param user 사용자
   * @param dto 댓글 생성 요청 DTO
   * @returns 댓글 생성 성공 여부
   */
  async createComment(
    user: User,
    dto: CommentCreateDto,
  ): Promise<CommentDataDto> {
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
      let content;

      if (!dto?.ticketId && !dto?.issueId) {
        throw new BadRequestException('업무 또는 이슈 id를 입력해야 합니다.');
      }

      if (dto?.ticketId && dto?.issueId) {
        throw new BadRequestException(
          '업무 댓글과 이슈 댓글은 동시에 생성할 수 없습니다.',
        );
      }

      if (dto?.ticketId) {
        content = await this.contentRepository.findOne({
          where: {
            ticket: { ticketId: dto?.ticketId },
          },
        });

        if (!content) {
          throw new NotFoundException('업무를 찾을 수 없습니다.');
        }
      } else if (dto?.issueId) {
        content = await this.contentRepository.findOne({
          where: {
            issue: { issueId: dto?.issueId },
          },
        });

        if (!content) {
          throw new NotFoundException('이슈를 찾을 수 없습니다.');
        }
      }

      const comment = await this.commentRepository.save({
        createrUid,
        createrName,
        detail: dto?.detail,
        content,
      });

      // 멘션 처리
      if (dto?.mentionUserUids) {
        for (const mentionUserUid of dto?.mentionUserUids) {
          const member = memberList.find(
            (member) => member.memberUid === mentionUserUid,
          );
          if (member) {
            await this.mentionRepository.save({
              projectUid: dto?.projectUid,
              comment: comment,
              createrUid: createrUid,
              createrName: createrName,
              targetUid: mentionUserUid,
              targetName: member.name,
            });

            await this.alarmRepository.save({
              projectUid: dto?.projectUid,
              memberUid: mentionUserUid,
              targetId: dto.issueId,
              type: AlarmTypeEnum.COMMENT_MENTION,
              detail: `댓글에서 '${userInfo.name}'님이 '${member.name}'님을 멘션했습니다.`,
            });
          }
        }
      }

      return this.getCommentList(user, {
        projectUid: dto?.projectUid,
        ticketId: dto?.ticketId || null,
        issueId: dto?.issueId || null,
      });
    } catch (error) {
      this.logger.error(error);
      if (error.errorCode) {
        throw error;
      } else {
        throw new InternalServerErrorException(
          '댓글 생성 중 오류가 발생했습니다.',
        );
      }
    }
  }

  /**
   * 댓글 목록 조회
   * @param user 사용자
   * @param dto 댓글 목록 조회 요청 DTO
   * @returns 댓글 목록
   */
  async getCommentList(
    user: User,
    dto: CommentGetDto,
  ): Promise<CommentDataDto> {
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

    try {
      let content;

      if (!dto?.ticketId && !dto?.issueId) {
        throw new BadRequestException('업무 또는 이슈 id를 입력해야 합니다.');
      }

      if (dto?.ticketId && dto?.issueId) {
        throw new BadRequestException(
          '업무 댓글과 이슈 댓글은 동시에 생성할 수 없습니다.',
        );
      }

      if (dto?.ticketId) {
        content = await this.contentRepository.findOne({
          where: {
            ticket: { ticketId: dto?.ticketId },
          },
        });

        if (!content) {
          throw new NotFoundException('업무를 찾을 수 없습니다.');
        }
      } else if (dto?.issueId) {
        content = await this.contentRepository.findOne({
          where: {
            issue: { issueId: dto?.issueId },
          },
        });

        if (!content) {
          throw new NotFoundException('이슈를 찾을 수 없습니다.');
        }
      }

      const commentList = await this.commentRepository
        .createQueryBuilder('comment')
        .innerJoinAndSelect(
          'comment.mentions',
          'mentions',
          'mentions.isDeleted = false',
        )
        .where('comment.content.contentId = :contentId', {
          contentId: content?.contentId,
        })
        .orderBy('comment.createdDate', 'DESC')
        .getMany();

      return {
        projectUid: dto?.projectUid,
        commentList: commentList.map((comment) => ({
          commentId: comment?.commentId,
          createrUid: comment?.createrUid,
          createrName: comment?.createrName,
          detail: comment?.detail,
          createdDate: comment?.createdDate,
          mentionUserList: comment?.mentions.map((mention) => ({
            mentionUserUid: mention?.targetUid,
            mentionUserName: mention?.targetName,
          })),
        })),
      };
    } catch (error) {
      this.logger.error(error);
      if (error.errorCode) {
        throw error;
      } else {
        throw new InternalServerErrorException(
          '댓글 목록 조회 중 오류가 발생했습니다.',
        );
      }
    }
  }
}
