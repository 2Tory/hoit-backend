// ** Nest Imports
import { Controller } from "@nestjs/common";

// ** Module Imports
import ChatService from "../service/chat.service";

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path : '/chat', version: '1'})
export default class ChatController {
    constructor(private readonly chatService: ChatService){}
}