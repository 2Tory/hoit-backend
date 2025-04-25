// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import ChatRoom from "../domain/chat-room.entity";

@CustomRepository(ChatRoom)
export default class ChatRoomRepository extends Repository<ChatRoom>{}