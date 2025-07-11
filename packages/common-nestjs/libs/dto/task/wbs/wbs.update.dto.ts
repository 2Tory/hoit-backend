import { ApiProperty } from '@nestjs/swagger';
import { Wbs1DepthDto } from '../../../response/task/wbs/wbs.get.response.dto';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class RequestWbsUpdateDto {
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

  @ApiProperty({
    type: [Wbs1DepthDto],
    description: 'wbs 내용',
  })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Wbs1DepthDto)
  wbs: Wbs1DepthDto[];
}
