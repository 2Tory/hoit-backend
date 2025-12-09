import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';

export class WorkerStatisticsDto {
  @ApiProperty({
    description: '이름',
    example: '홍길동',
  })
  workerName: string;

  @ApiProperty({
    description: 'UID',
    example: 'user-123',
  })
  workerUid: string;

  @ApiProperty({
    description: '총 업무 개수',
    example: 15,
  })
  totalTasks: number;

  @ApiProperty({
    description: '완료된 업무 개수',
    example: 10,
  })
  completedTasks: number;
}

export class WorkerStatisticsDataDto {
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

  @ApiProperty({
    description: '멤버별 작업량 통계',
    type: [WorkerStatisticsDto],
  })
  workerStatisticsList: WorkerStatisticsDto[];
}

export class WorkerTaskStatisticsResponseDto extends ResponseDto {
  @ApiProperty({
    description: '멤버별 작업량 통계 데이터',
    type: WorkerStatisticsDataDto,
  })
  data: WorkerStatisticsDataDto;
}
