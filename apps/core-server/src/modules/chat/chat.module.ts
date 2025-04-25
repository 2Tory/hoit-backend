// ** Nest Imports
import { Module } from "@nestjs/common";

// ** Typeorm Imports
import { TypeOrmModule } from "@nestjs/typeorm";
import { TypeOrmExModule } from "common-nestjs";

// ** Custom Module Imports
import ChatService from "./service/chat.service";
import ChatController from "./controller/chat.controller";
import ChatRoomMember from "./domain/chat-room.member.entity";
import ChatRoom from "./domain/chat-room.entity";
import ChatMessage from "./domain/chat-message.entity";
import ChatRoomRepository from "./repository/chat-room.repository";
import ChatRoomMemberRepository from "./repository/chat-room.member.repository";
import ChatMessageRepository from "./repository/chat-message.repository";

@Module({
  imports: [
    TypeOrmModule.forFeature([ChatRoom, ChatRoomMember, ChatMessage]),
    TypeOrmExModule.forCustomRepository([ChatRoomRepository, ChatRoomMemberRepository, ChatMessageRepository]),
  ],
  exports: [ChatService],
  controllers: [ChatController],
  providers: [ChatService],
})
export default class ChatModule {}