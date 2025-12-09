// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import { ChatRoomType } from '../../../enum/chat/chat-room.type.enum';
import { ChatMemberDto } from './chat.member.dto';
import { ResponseDto } from '../../../types';

export class ChatMessageDto {
  @ApiProperty({
    example: 1,
    description: '유저 Id',
  })
  @Expose()
  userId: number;

  @ApiProperty({
    example: '홍길동',
    description: '유저 이름',
  })
  @Expose()
  name: string;

  @ApiProperty({
    example: 1,
    description: '채팅 메세지 ID',
  })
  @Expose()
  chatMessageId: number;

  @ApiProperty({
    example: '채팅 메세지',
    description: '채팅 메세지',
  })
  @Expose()
  message: string;

  @ApiProperty({
    example: 3,
    description: '읽지 않은 수',
  })
  @Transform(({ value }) => Number(value))
  @Expose()
  unReadCount: number;

  @ApiProperty({
    example: '2025-06-28T07:56:10.837Z',
    description: '채팅 메세지 생성일',
  })
  @Expose()
  createdDate: Date;
}

export class ChatRoomMessagesDto {
  @ApiProperty({
    example: 1,
    description: '채팅방 ID',
  })
  @Expose()
  chatRoomId: number;

  @ApiProperty({
    description: '채팅방 메세지 리스트'
  })
  @Expose()
  chatMessages: ChatMessageDto[];
}

// ** GET : /api/v1/chat/message/{chatRoomId}
export class ChatMessageResponseDto extends ResponseDto {
  @ApiProperty({
    type: ChatRoomMessagesDto,
    description: '응답 데이터',
  })
  data: ChatRoomMessagesDto[]
}


