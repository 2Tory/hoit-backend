import { Payload } from '@nestjs/microservices';
// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

// ** Module Imports
import ChatService from '../service/chat.service';

// ** Custom Imports
import { ChatGroupDto, ChatIndividualDto, ChatRoomMessagesDto, RequestSaveChatGroupMemberDto, User } from 'common-nestjs';
import { RequestChatSaveGroupDto } from 'common-nestjs';
import { RequestChatSaveUserDto } from 'common-nestjs';
import { RequestChatSendMessageDto } from 'common-nestjs';
import ChatMessage from '../domain/chat-message.entity';
import ChatRoomMember from '../domain/chat-room.member.entity';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/chat', version: '1' })
export default class ChatController {
  constructor(private readonly chatService: ChatService) {}

  /**
   * 채팅방 리스트 조회
   */
  @MessagePattern('chat.find.all')
  public async findAll(user: User) {
    return await this.chatService.findAllChatRoom(user);
  }

  /**
   * 유저 채팅방 생성
   */
  @MessagePattern('chat.save.user')
  public async saveUserRoom(
    @Payload()
    data: {
      user: User;
      dto: RequestChatSaveUserDto;
    },
  ): Promise<ChatIndividualDto> {
    return await this.chatService.saveUserRoom(data.user, data.dto);
  }

  /**
   * 단체 채팅방 생성
   */
  @MessagePattern('chat.save.group')
  public async saveGroupRoom(
    @Payload()
    data: {
      user: User;
      dto: RequestChatSaveGroupDto;
    },
  ): Promise<ChatGroupDto> {
    return await this.chatService.saveGroupRoom(data.user, data.dto);
  }

  /**
   * 단체 채팅방 생성
   */
  @MessagePattern('chat.member.save')
  public async saveGroupChatMember(
    @Payload()
    data: {
      user: User;
      dto: RequestSaveChatGroupMemberDto;
    },
  ): Promise<ChatRoomMember> {
    return await this.chatService.saveChatMember(data.user, data.dto);
  }

  /**
   * 채팅방 정보 조회
   */
  @MessagePattern('chat.find.info')
  public async findChatInfo(
    @Payload()
    data: {
      user: User;
      chatRoomId: number;
    },
  ): Promise<ChatGroupDto> {
    return await this.chatService.findChatInfo(data.user, data.chatRoomId);
  }

  /**
   * 채팅방 권한 확인
   */
  @MessagePattern('chat.room.join')
  public async joinChatRoom(
    @Payload() data: { user: User; chatRoomId: number },
  ): Promise<void> {
    await this.chatService.joinChatRoom(data.user, data.chatRoomId);
  }

  /**
   * 채팅방 메세지 조회
   */
  @MessagePattern('chat.message.find.all')
  public async findAllChatMessage(
    @Payload() data: { user: User; chatRoomId: number },
  ): Promise<ChatRoomMessagesDto> {
    return await this.chatService.findAllChatMessage(
      data.user,
      data.chatRoomId,
    );
  }

  /**
   * 채팅 전송
   */
  @MessagePattern('chat.message.save')
  public async sendMessage(
    @Payload()
    data: {
      user: User;
      dto: RequestChatSendMessageDto;
      userIds: number[];
    },
  ): Promise<ChatMessage> {
    return await this.chatService.saveChatMessage(
      data.user,
      data.dto,
      data.userIds,
    );
  }

  /**
   * 채팅방 나가기
   */
  @MessagePattern('chat.room.member.soft.delete')
  public async softDelete(
    @Payload()
    data: {
      user: User;
      chatRoomId: number;
    },
  ) {
    await this.chatService.softDeleteChatRoomMember(data.user, data.chatRoomId);
  }

  /**
   * 채팅방 내보내기
   */
  @MessagePattern('chat.room.member.kick.soft.delete')
  public async softDeleteMember(
    @Payload()
    data: {
      user: User;
      chatRoomId: number;
      targetUserId: number;
    },
  ) {
    await this.chatService.softDeleteChatRoomMemberKick(
      data.user,
      data.chatRoomId,
      data.targetUserId,
    );
  }

  /**
   * 대화 상대 차단
   */
  @MessagePattern('chat.member.block')
  public async chatMemberBlock(
    @Payload()
    data: {
      user: User;
      targetUserId: number;
    },
  ) {
    await this.chatService.chatMemberBlock(data.user, data.targetUserId);
  }
}
