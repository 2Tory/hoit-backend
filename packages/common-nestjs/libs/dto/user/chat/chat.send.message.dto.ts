// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Enum Imports
import { ChatRoomType } from './../../../../../../apps/core-server/src/modules/chat/enum/chat-room.type.enum';

// ** Pipe Imports
import { IsEnum, IsNumber, IsString } from 'class-validator';

export class RequestChatSendMessageDto {
  @ApiProperty({
    example: ChatRoomType.INDIVIDUAL,
    description: '채팅방 타입',
    enum: ChatRoomType,
  })
  @IsEnum(ChatRoomType)
  chatRoomType: ChatRoomType;

  @ApiProperty({ example: 1, description: '채팅방 Id' })
  @IsNumber()
  chatRoomId: number;

  @ApiProperty({ example: '채팅 메세지', description: '채팅 메세지' })
  @IsString()
  message: string;
}
