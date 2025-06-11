import { ChatGroupDto, ChatIndividualDto } from './../../../../../../packages/common-nestjs/libs/response/core/chat/chat.info.response.dto';
// ** Dto, Enum, Entity Imports

import { ChatMemberDto } from 'common-nestjs';
import ChatRoom from "../domain/chat-room.entity";
import { plainToInstance } from "class-transformer";
import ChatRoomMember from "../domain/chat-room.member.entity";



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


}
