// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsNumber } from 'class-validator';

export class RequestChatSaveGroupDto {
  @ApiProperty({
    example: 1,
    description: '프로젝트 ID',
  })
  @IsNumber()
  projectId: number;
}

export class RequestSaveChatGroupMemberDto {
  @ApiProperty({
    example: 1,
    description: '채팅방 ID',
  })
  @IsNumber()
  chatRoomId: number;

  @ApiProperty({
    example: 1,
    description: '초대할 유저 ID',
  })
  @IsNumber()
  userId: number;
}
