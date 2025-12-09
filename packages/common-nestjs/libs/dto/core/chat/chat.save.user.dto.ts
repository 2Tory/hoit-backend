// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsNumber } from 'class-validator';

export class RequestChatSaveUserDto {
  @ApiProperty({
    example: 1,
    description: '포로젝트 ID',
  })
  @IsNumber()
  projectId: number;

  @ApiProperty({
    example: 1,
    description: '유저 ID',
  })
  @IsNumber()
  userId: number;
}
