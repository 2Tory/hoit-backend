// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { ChatRoomType } from '../../../enum/chat/chat-room.type.enum';
import { ChatMemberDto } from './chat.member.dto';
import { ResponseDto } from '../../../types';


export class ChatInfoDto {
  @ApiProperty({
    example: 1,
    description: '채팅방 Id',
  })
  @Expose()
  chatRoomId: number;

  @ApiProperty({
    example: 1,
    description: '채팅방 Id',
  })
  @Expose()
  projectId: number;

  @ApiProperty({
    example: ChatRoomType.GROUP,
    description: '테마 타입',
    enum: ChatRoomType,
  })
  @Expose()
  chatRoomType: ChatRoomType;
}

export class ChatGroupDto extends ChatInfoDto {
  @ApiProperty({
    description: '멤버',
    type: ChatMemberDto,
    isArray: true,
  })
  @Expose()
  chatMembers: ChatMemberDto[];
}


// ** POST : /api/v1/chat/group
export class ChatGroupResponseDto extends ResponseDto {
  @ApiProperty({
    type: ChatGroupDto,
    description: '응답 데이터',
  })
  data: ChatGroupDto;
}
