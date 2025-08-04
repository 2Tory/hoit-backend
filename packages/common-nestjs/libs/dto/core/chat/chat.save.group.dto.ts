// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsNumber } from 'class-validator';

export class RequestChatSaveGroupDto {
  @ApiProperty({
    example: 1,
    description: '포로젝트 ID',
  })
  @IsNumber()
  projectId: number;
}
