// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsNumber } from 'class-validator';

export class RequestChatBlockDto {
  @ApiProperty({ example: 1, description: '채팅방 id' })
  @IsNumber()
  chatRoomId: number;
}
