import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';

export class TaskChartDataDto {
  @ApiProperty({
    description: '파트',
    example: '기획',
  })
  part: string;

  @ApiProperty({
    description: '작업 개수',
    example: 1,
  })
  count: number;
}
export class TaskChartDto {
  @ApiProperty({
    description: '날짜',
    example: '2025-01-01',
  })
  date: Date;

  @ApiProperty({
    description: '업무 영역 차트 데이터',
    type: [TaskChartDataDto],
  })
  list: TaskChartDataDto[];
}

export class TaskChartResponseDto extends ResponseDto {
  @ApiProperty({
    description: '업무 영역 차트 데이터',
    type: [TaskChartDto],
  })
  data: TaskChartDto[];
}
