import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class WbsGetRequestDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '67c528b9-dc3d-44ae-bfa5-a5d4804f2ab9',
  })
  @IsNotEmpty()
  @IsString()
  projectUid: string;

  @ApiProperty({
    description: 'wbs id',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  wbsId: number;
}
