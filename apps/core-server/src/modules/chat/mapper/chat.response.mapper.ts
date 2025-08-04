// ** Dto, Enum, Entity Imports
import { ChatMemberDto, ChatGroupDto, ChatIndividualDto, ChatInfoResponseDto, ChatMessageDto, ChatRoomMessagesDto} from 'common-nestjs';
import ChatRoom from "../domain/chat-room.entity";
import { plainToInstance } from "class-transformer";
import ChatRoomMember from "../domain/chat-room.member.entity";
import ChatMessage from '../domain/chat-message.entity';
import { Equal } from 'typeorm';
import ProjectMember from '../../project/domain/project-member.entity';


interface RawChatMessage {
  chatMessageId: number;
  message: string;
  createdDate: Date;
  userId: number;
  name: string;
  chatRoomId: number;
  unReadCount: string;
}

export class ChatResponseMapper {

  public toGroupChatRoomInfoDto(chat: ChatRoom, chatMembers: ChatRoomMember[]): ChatGroupDto {
    const members = chatMembers.map(mem => {
      return plainToInstance(ChatMemberDto, mem, {excludeExtraneousValues: true})
    })
    const data = { ...chat, chatMembers: members };
    return plainToInstance(ChatGroupDto, data, {excludeExtraneousValues: true});
  }

  public toIndividualRoomInfoDto(chat: ChatRoom, chatMember: ChatRoomMember): ChatIndividualDto {
    const member = plainToInstance(ChatMemberDto, chatMember, {excludeExtraneousValues: true});
    const data = {...chat, chatMember: member}
    return plainToInstance(ChatIndividualDto, data, { excludeExtraneousValues: true });
  }

  public toChatInfoResponseDto(chat:ChatRoom, notInvitedMembers?: ProjectMember[]): ChatGroupDto {
    const members = chat.chatRoomMembers.map((mem) => {
      const data = {userId: mem.userId.userId, name: mem.userId.name}
      return plainToInstance(ChatMemberDto, data, {
        excludeExtraneousValues: true,
      });
    });
    let data: any = { chatRoomId: chat.chatRoomId, chatRoomType: chat.roomType, projectId: chat.projectId.projectId, title:chat.projectId.title, chatMembers: members };
    if (notInvitedMembers && notInvitedMembers.length > 0) {
      const notInvited = notInvitedMembers.map((mem) => {
        const data = { userId: mem.userId.userId, name: mem.userId.name };
        return plainToInstance(ChatMemberDto, data, {
          excludeExtraneousValues: true,
        });
      });
      data.notInvitedChatMembers = notInvited;
    }
    return plainToInstance(ChatGroupDto, data, {excludeExtraneousValues: true})
  }

  public toChatMessageResponseDto(data: RawChatMessage[]) {
    const chatMessages = data.map(message => {
      return plainToInstance(ChatMessageDto, {...message, userId: message.userId, name: message.name}, {excludeExtraneousValues: true})
    })
    return plainToInstance(ChatRoomMessagesDto, { chatRoomId: data[0].chatRoomId, chatMessages}, {excludeExtraneousValues: true});
  }


}
