// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

// ** Pipe Imports

export class ActivityResponseDto {
  @Expose()
  @ApiProperty({ example: 1, description: '활동ID' })
  activityHistoryId: number;

  @Expose()
  @ApiProperty({
    example: '활동명',
    description: '활동명',
  })
  activityName: string;

  @Expose()
  @ApiProperty({
    example: '활동 내용',
    description: '활동 내용',
  })
  activityDetail: string;

  @Expose()
  @ApiProperty({
    example: '2020-01',
    description: '활동 시작 기간',
  })
  startActivityPeriod: string;

  @Expose()
  @ApiProperty({
    example: '2022-12',
    description: '활동 종료 기간',
  })
  endActivityPeriod: string;

  @Expose()
  @ApiProperty({
    example: '관련 기관',
    description: '관련 기관',
  })
  relatedOrganizations: string;
}