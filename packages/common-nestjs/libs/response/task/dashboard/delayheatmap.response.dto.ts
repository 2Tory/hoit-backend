import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';
import { ContentDelayEnum } from '../../../enum/content/content.delay.enum';

export class DelayHeatmapDataDto {
  @ApiProperty({
    description: '작업자 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  workerUid: string;

  @ApiProperty({
    description: '작업자 이름',
    example: '홍길동',
  })
  workerName: string;

  @ApiProperty({
    description: '작업 제목',
    example: '작업 제목',
  })
  title: string;

  @ApiProperty({
    description: '지연 일수',
    example: 1,
  })
  delayDay: number;

  @ApiProperty({
    description: '지연 사유',
    example: '지연 사유',
  })
  delayReason: ContentDelayEnum;
}

export class DelayHeatmapDataGroupDto {
  @ApiProperty({
    description: '파트',
    example: '기획',
  })
  part: string;
  task: DelayHeatmapDataDto[];
}

export class DelayHeatmapDto {
  @ApiProperty({
    description: '날짜',
    example: '2025-01-01',
  })
  date: Date;

  @ApiProperty({
    description: '지연 히트맵 데이터',
    type: [DelayHeatmapDataGroupDto],
  })
  list: DelayHeatmapDataGroupDto[];
}

export class DelayHeatmapResultDto {
  @ApiProperty({
    description: '지연 히트맵 데이터',
    type: [DelayHeatmapDto],
  })
  delayHeatmapList: DelayHeatmapDto[];

  @ApiProperty({
    description: '파트 목록',
    type: [String],
    example: ['기획', '개발', '디자인'],
  })
  partList: string[];
}

export class DelayHeatmapResponseDto extends ResponseDto {
  @ApiProperty({
    description: '지연 히트맵 데이터',
    type: DelayHeatmapResultDto,
  })
  data: DelayHeatmapResultDto;
}
