import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';

export class AverageStayTimeDto {
  @ApiProperty({
    description: '단계 이름',
    example: '생성 → 배정',
  })
  stepName: string;

  @ApiProperty({
    description: '평균 체류 일수',
    example: 1.4,
  })
  averageDays: number;
}

export class AverageStayTimeDataDto {
  @ApiProperty({
    description: '평균 체류 시간 목록',
    type: [AverageStayTimeDto],
  })
  averageStayTimeList: AverageStayTimeDto[];
}

export class AverageStayTimeResponseDto extends ResponseDto {
  @ApiProperty({
    description: '평균 체류 시간 목록',
    type: [AverageStayTimeDto],
  })
  averageStayTimeList: AverageStayTimeDto[];
}
