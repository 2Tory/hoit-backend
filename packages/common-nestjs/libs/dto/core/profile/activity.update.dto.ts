// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto Imports
import { RequestActivitySaveDto } from './activity.save.dto';

// ** Pipe Imports
import { IsBoolean, IsNumber, IsOptional, IsString, Matches } from 'class-validator';

export class RequestActivityUpdateDto extends RequestActivitySaveDto {
  @ApiProperty({
    example: 1,
    description: '활동 Id (기존 데이터가 있을 경우)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  activityHistoryId: number;

  @ApiProperty({
    example: false,
    description: '삭제 여부',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isDeleted: boolean;
}
