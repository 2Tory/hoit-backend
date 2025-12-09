import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';
import { ContentDelayEnum } from '../../../enum/content/content.delay.enum';

export class TaskRiskAnalysisDto {
  @ApiProperty({
    description: '업무 id',
    example: 1,
  })
  taskId: number;

  @ApiProperty({
    description: '업무명',
    example: '업무명',
  })
  title: string;

  @ApiProperty({
    description: '업무 담당자',
    example: '담당자',
  })
  workerName: string;

  @ApiProperty({
    description: '업무 담당자 프로필 이미지',
    example: 'https://example.com/profile.jpg',
  })
  workerProfileImage: string;

  @ApiProperty({
    description: '최초 종료일',
    example: '2025-01-01',
  })
  firstEndDate: Date | null;

  @ApiProperty({
    description: '최종 종료일',
    example: '2025-01-01',
  })
  finalEndDate: string | null;

  @ApiProperty({
    description: '지연 일수',
    example: 1,
  })
  delayDays: number;

  @ApiProperty({
    description: '지연 사유',
    example: '지연 사유',
  })
  delayReason: ContentDelayEnum[] | null;

  @ApiProperty({
    description: '재 시작 횟수',
    example: 1,
  })
  reopenCount: number;

  @ApiProperty({
    description: '종료일 변경 횟수',
    example: 1,
  })
  changeEndDateCount: number;
}

export class TaskRiskAnalysisResponseDto extends ResponseDto {
  @ApiProperty({
    description: '업무 리스크 분석 데이터',
    type: [TaskRiskAnalysisDto],
  })
  data: TaskRiskAnalysisDto[];
}
