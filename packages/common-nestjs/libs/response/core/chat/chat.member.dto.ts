// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

export class ChatMemberDto {
  @ApiProperty({
    example: 1,
    description: '채팅방 멤버 Id',
  })
  @Expose()
  chatRoomMemberId: number;

  @ApiProperty({
    example: 1,
    description: '유저 Id',
  })
  @Expose()
  userId: number;

  @ApiProperty({
    example: false,
    description: '삭제 여부',
  })
  @Expose()
  @Transform(({ value }) => Boolean(value))
  isDeleted: boolean;
}
