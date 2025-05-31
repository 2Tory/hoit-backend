// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import ChatRoomRepository from '../repository/chat-room.repository';
import ChatRoomMemberRepository from '../repository/chat-room.member.repository';
import ChatMessageRepository from '../repository/chat-message.repository';
import { Transactional } from 'typeorm-transactional';
import { InternalServerErrorException } from 'common-nestjs';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class ChatService {
  constructor(
    private readonly chatRoomRepository: ChatRoomRepository,
    private readonly chatRoomMemberRepository: ChatRoomMemberRepository,
    private readonly chatMessageRepository: ChatMessageRepository,
  ) {}

  private logger = new Logger(ChatService.name);

  /**
   * 회원탈퇴시 본인 참여 정보 및 메이커 프로젝트 채팅방 삭제
   * @param userId 유저 ID
   * @param projectIds 메이커 프로젝트 id 배열
   */
  @Transactional()
  public async softDeletedMyChat(userId: number, projectIds: number[] ): Promise<void> {
    try {
      const chatRoomIds = await this.chatRoomMemberRepository.findAllChatRoomId(userId)

      await this.chatRoomMemberRepository.softDeleteMyAllWithUpdate(userId);
      
      // 본인이 메이커인 프로젝트 그룹 채팅 및 개인 채팅방 삭제
      if (projectIds && projectIds.length > 0) {
        await this.chatRoomRepository.softDeleteMyProjectChatWithUpdate(projectIds)
      }
      // 본인이 참여중인 프로젝트 개인 채팅방 삭제
      await this.chatRoomRepository.softDeleteMyPersonalChatWithUpdate(chatRoomIds)
      

      // 채팅방 멤버에서 본인 정보 제거
    } catch (error) {
      this.logger.error(error.stack)
      throw new InternalServerErrorException('유저 참여 채팅 정보 삭제 시 오류가 발생했습니다.')
    }
  }
}
