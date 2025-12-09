import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';

export class TaskDistributionDto {
  @ApiProperty({
    description: '업무 id',
    example: 1,
  })
  taskId: number;

  @ApiProperty({
    description: '파트명',
    example: 'Part',
  })
  part: string;

  @ApiProperty({
    description: '업무명',
    example: '업무명',
  })
  title: string;

  @ApiProperty({
    description: '종료일',
    example: '2025-01-01',
  })
  endDate: Date | null;

  @ApiProperty({
    description: '완료일',
    example: '2025-01-01',
  })
  doneDate: string | null;

  @ApiProperty({
    description: '일수 차이 (완료일 - 종료일)',
    example: 1,
  })
  dateDifference: number;
}

export class TaskDistributionDataDto {
  @ApiProperty({
    description: '업무 분포 추이 데이터',
    type: [TaskDistributionDto],
  })
  taskDistributionList: TaskDistributionDto[];

  @ApiProperty({
    description: '프로젝트 시작 일자',
    example: '2025-01-01',
  })
  projectStartDate: Date;

  @ApiProperty({
    description: '프로젝트 종료 일자',
    example: '2025-01-01',
  })
  projectEndDate: Date | null;
}

export class TaskDistributionResponseDto extends ResponseDto {
  @ApiProperty({
    description: '업무 분포 추이 데이터',
    type: TaskDistributionDataDto,
  })
  data: TaskDistributionDataDto;
}
