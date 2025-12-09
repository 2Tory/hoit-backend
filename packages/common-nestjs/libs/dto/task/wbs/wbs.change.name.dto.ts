// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class RequestWbsChangeNameDto {
  @ApiProperty({
    example: '67c528b9-dc3d-44ae-bfa5-a5d4804f2ab9',
    description: '프로젝트 uid',
  })
  @IsNotEmpty()
  @IsString()
  projectUid: string;

  @ApiProperty({ example: '1', description: 'wbs id' })
  @IsNotEmpty()
  @IsNumber()
  wbsId: number;

  @ApiProperty({ example: '기획 WBS', description: '변경할 이름' })
  @IsNotEmpty()
  @IsString()
  title: string;
}
