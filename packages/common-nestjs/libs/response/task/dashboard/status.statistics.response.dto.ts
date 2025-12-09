import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';

export class StatusCountDto {
  @ApiProperty({
    description: '작업 상태',
    example: 'Done',
  })
  status: string;

  @ApiProperty({
    description: '해당 상태의 작업 개수',
    example: 10,
  })
  count: number;
}

export class StatusStatisticsDataDto {
  @ApiProperty({
    description: '상태별 작업 개수',
    type: [StatusCountDto],
  })
  statusCounts: StatusCountDto[];
}

export class StatusStatisticsResponseDto extends ResponseDto {
  @ApiProperty({
    description: '상태별 작업 개수',
    type: [StatusCountDto],
  })
  statusCounts: StatusCountDto[];
}
