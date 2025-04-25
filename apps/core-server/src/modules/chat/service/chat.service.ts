// ** Nest Imports
import { Injectable, Logger } from "@nestjs/common";

// ** Custom Module Imports
import ChatRoomRepository from "../repository/chat-room.repository";
import ChatRoomMemberRepository from "../repository/chat-room.member.repository";
import ChatMessageRepository from "../repository/chat-message.repository";

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class ChatService {
    constructor(
        private readonly chatRoomRepository: ChatRoomRepository,
        private readonly chatRoomMemberRepository: ChatRoomMemberRepository,
        private readonly chatMessageRepository: ChatMessageRepository
    ){}

    private logger = new Logger(ChatService.name);
}