// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import ChatMessage from "../domain/chat-message.entity";

@CustomRepository(ChatMessage)
export default class ChatMessageRepository extends Repository<ChatMessage>{}