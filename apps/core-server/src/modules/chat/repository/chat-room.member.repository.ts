// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import ChatRoomMember from "../domain/chat-room.member.entity";

@CustomRepository(ChatRoomMember)
export default class ChatRoomMemberRepository extends Repository<ChatRoomMember>{}