import { Payload } from '@nestjs/microservices';
// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

// ** Module Imports
import ChatService from '../service/chat.service';

// ** Custom Imports
import { ChatGroupDto, ChatIndividualDto, User } from 'common-nestjs';
import { RequestChatSaveGroupDto } from 'common-nestjs';
import { RequestChatSaveUserDto } from 'common-nestjs';
import { RequestChatSendMessageDto } from 'common-nestjs';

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
  public async findAll(user: User) {}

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
   * 유저 채팅방 조회
   */
  @MessagePattern('chat.find.user')
  public async findUserRoom(
    @Payload()
    data: {
      user: User;
      chatRoomId: number;
    },
  ) {}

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
   * 단체 채팅방 조회
   */
  @MessagePattern('chat.find.group')
  public async findGroupRoom(
    @Payload()
    data: {
      user: User;
      chatRoomId: number;
    },
  ) {}

  /**
   * 채팅 전송
   */
  @MessagePattern('chat.send')
  public async sendMessage(
    @Payload()
    data: {
      user: User;
      dto: RequestChatSendMessageDto;
    },
  ) {}

  /**
   * 읽지 않은 채팅 조회
   */
  @MessagePattern('chat.unread')
  public async findAllUnreadMessage(user: User) {}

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
   * 채팅방 나가기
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
    await this.chatService.softDeleteChatRoomMemberKick(data.user, data.chatRoomId, data.targetUserId)
  }
}
