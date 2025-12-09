// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsString, Length, Matches } from 'class-validator';

export class RequestActivitySaveDto {
  @ApiProperty({
    example: '활동명',
    description: '활동명',
  })
  @IsString()
  activityName: string;

  @ApiProperty({
    example: '활동 내용',
    description: '활동 내용',
  })
  @IsString()
  activityDetail: string;

  @ApiProperty({
    example: '2020-01',
    description: '활동 시작 기간',
  })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: '활동일자는 YYYY-MM 형식이어야 합니다.',
  })
  @Length(7)
  @IsString()
  startActivityPeriod: string;

  @ApiProperty({
    example: '2022-12',
    description: '활동 종료 기간',
  })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: '활동일자는 YYYY-MM 형식이어야 합니다.',
  })
  @Length(7)
  @IsString()
  endActivityPeriod: string;

  @ApiProperty({
    example: '관련 기관',
    description: '관련 기관',
  })
  @IsString()
  relatedOrganizations: string;
}