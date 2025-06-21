// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class RequestWbsCreateDto {
  @ApiProperty({
    example: '67c528b9-dc3d-44ae-bfa5-a5d4804f2ab9',
    description: '프로젝트 uid',
  })
  @IsString()
  projectUid: string;

  @ApiProperty({
    example: '67c528b9-dc3d-44ae-bfa5-a5d4804f2ab9',
    description: '프로젝트 멤버 uid',
  })
  @IsString()
  memberUid: string;

  @ApiProperty({ example: '1', description: '템플릿 id' })
  @IsOptional()
  @IsNumber()
  templateId: number;
}
