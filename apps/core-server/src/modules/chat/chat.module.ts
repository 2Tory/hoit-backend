// ** Nest Imports
import { forwardRef, Module } from "@nestjs/common";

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
import ProjectModule from "../project/project.module";
import EngineerModule from "../engineer/engineer.module";
import ProfileModule from "../profile/profile.module";
import InteractionModule from "../interaction/interaction.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([ChatRoom, ChatRoomMember, ChatMessage]),
    TypeOrmExModule.forCustomRepository([ChatRoomRepository, ChatRoomMemberRepository, ChatMessageRepository]),
    forwardRef(() => ProjectModule),
    forwardRef(() => EngineerModule),
    forwardRef(() => ProfileModule),
    forwardRef(() => InteractionModule)
  ],
  exports: [ChatService],
  controllers: [ChatController],
  providers: [ChatService],
})
export default class ChatModule {}