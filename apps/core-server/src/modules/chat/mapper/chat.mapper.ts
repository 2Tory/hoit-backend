// ** Dto, Enum, Entity Imports

import { ChatRoomType } from "common-nestjs";
import ChatRoom from "../domain/chat-room.entity";
import { plainToInstance } from "class-transformer";
import ChatRoomMember from "../domain/chat-room.member.entity";
import { Equal } from "typeorm";



export class ChatMapper {

  public toChatRoomEntity(userId: number, projectId: number, roomType: ChatRoomType): ChatRoom {
    return plainToInstance(ChatRoom, { userId, projectId, roomType });
  }

  public toChatRoomMemberEntity(userId: number, chatRoomId: number): ChatRoomMember {
    return plainToInstance(ChatRoomMember, { userId, chatRoom: chatRoomId });
  }
}
