// ** Dto, Enum, Entity Imports
import { plainToInstance } from "class-transformer";
import { ChatGroupDto, ChatIndividualDto, ChatMemberDto, ChatMessageDto, ChatRoomMessagesDto } from 'common-nestjs';
import ProjectMember from '../../project/domain/project-member.entity';
import ChatRoom from "../domain/chat-room.entity";
import ChatRoomMember from "../domain/chat-room.member.entity";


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
    const makerId = chat.projectId.userId.userId;
    const members = chat.chatRoomMembers.map((mem) => {
      const user = mem.userId;
      const data = {
        userId: user.userId,
        name: user.name,
        profileId: user.profileId.profileId,
        isDeleted: mem.isDeleted,
        role: user.userId === makerId ? 'MAKER' : 'ENGINEER',
      };
      return plainToInstance(ChatMemberDto, data, {
        excludeExtraneousValues: true,
      });
    });
    const response: any = {
      chatRoomId: chat.chatRoomId,
      chatRoomType: chat.roomType,
      projectId: chat.projectId.projectId,
      title: chat.projectId.title,
      chatMembers: members,
    };
    if (notInvitedMembers?.length) {
      const notInvited = notInvitedMembers.map((mem) => {
        const user = mem.userId;
        const data = {
          userId: user.userId,
          profileId: user.profileId.profileId,
          name: user.name,
          isDeleted: mem.isDeleted,
        };
        return plainToInstance(ChatMemberDto, data, {
          excludeExtraneousValues: true,
        });
      });
      response.notInvitedChatMembers = notInvited;
    }
    return plainToInstance(ChatGroupDto, response, {
      excludeExtraneousValues: true,
    });
  }

  public toChatMessageResponseDto(data: RawChatMessage[]) {
    const chatMessages = data.map(message => {
      return plainToInstance(ChatMessageDto, {...message, userId: message.userId, name: message.name}, {excludeExtraneousValues: true})
    })
    return plainToInstance(ChatRoomMessagesDto, { chatRoomId: data[0].chatRoomId, chatMessages}, {excludeExtraneousValues: true});
  }


}
