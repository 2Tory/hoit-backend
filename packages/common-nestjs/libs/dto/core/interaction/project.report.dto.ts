// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsNumber, IsString } from 'class-validator';

export class RequestProjectReportDto {
  @ApiProperty({ example: 1, description: '프로젝트 id' })
  @IsNumber()
  projectId: number;

  @ApiProperty({ example: '신고합니다.', description: '신고 사유' })
  @IsString()
  reason: string;
}
