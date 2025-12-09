// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsNumber } from 'class-validator';

export class RequestProjectBlockDto {
  @ApiProperty({ example: 1, description: '프로젝트 id' })
  @IsNumber()
  projectId: number;
}
