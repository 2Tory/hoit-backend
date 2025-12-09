import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';

export class PartStatisticsDto {
  @ApiProperty({
    description: '파트명',
    example: '기획',
  })
  part: string;

  @ApiProperty({
    description: '해당 파트의 총 업무 수',
    example: 15,
  })
  totalTasks: number;

  @ApiProperty({
    description: '해당 파트의 완료된 업무 수',
    example: 10,
  })
  completedTasks: number;
}

export class PartStatisticsDataDto {
  @ApiProperty({
    description: '파트별 작업량 통계',
    type: [PartStatisticsDto],
  })
  partStatistics: PartStatisticsDto[];

  @ApiProperty({
    description: '전체 프로젝트 총 업무 개수',
    example: 50,
  })
  totalProjectTasks: number;

  @ApiProperty({
    description: '전체 프로젝트 완료된 업무 개수',
    example: 30,
  })
  totalProjectCompletedTasks: number;
}

export class PartStatisticsResponseDto extends ResponseDto {
  @ApiProperty({
    description: '파트별 작업량 통계',
    type: [PartStatisticsDataDto],
  })
  partStatistics: PartStatisticsDataDto;
}
