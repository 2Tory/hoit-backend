// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto Imports
import { RequestAwardsSaveDto } from './awards.save.dto';

// ** Pipe Imports
import { IsBoolean, IsNumber, IsOptional, IsString, Matches, } from 'class-validator';

export class RequestAwardsUpdateDto extends RequestAwardsSaveDto {
  @ApiProperty({
    example: 1,
    description: '수상 Id (기존 데이터가 있을 경우)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  awardsId: number;

  @ApiProperty({
    example: false,
    description: '삭제 여부',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isDeleted: boolean;
}
