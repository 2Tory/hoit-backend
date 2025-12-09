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
    example: 1,
    description: '유저 프로필 Id',
  })
  @Expose()
  profileId: number;

  @ApiProperty({
    example: '홍길동길동',
    description: '유저 이름',
  })
  @Expose()
  name: string;

  @ApiProperty({
    example: 'MAKER',
    description: '유저 역할',
  })
  @Expose()
  role: string;

  @ApiProperty({
    example: false,
    description: '삭제 여부',
  })
  @Expose()
  @Transform(({ value }) => Boolean(value))
  isDeleted: boolean;
}
