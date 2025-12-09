// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Enum Imports
import { ChatRoomType } from '../../../enum/chat/chat-room.type.enum';

// ** Pipe Imports
import { IsEnum, IsNumber, IsString } from 'class-validator';

export class RequestChatSendMessageDto {
  constructor(partial?: Partial<RequestChatSendMessageDto>) {
    if (partial) { Object.assign(this, partial) }
  }
  @ApiProperty({ example: 1, description: '채팅방 Id' })
  @IsNumber()
  chatRoomId: number;

  @ApiProperty({ example: '채팅 메세지', description: '채팅 메세지' })
  @IsString()
  message: string;
}
