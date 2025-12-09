import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';
import { ContentDelayEnum } from '../../../enum/content/content.delay.enum';

export class DelayReasonDto {
  @ApiProperty({
    description: '지연 사유',
    example: ContentDelayEnum.CLIENT_DELAY,
  })
  delayReason: ContentDelayEnum;

  @ApiProperty({
    description: '발생 횟수',
    example: 15,
  })
  count: number;
}

export class DelayReasonResponseDto extends ResponseDto {
  @ApiProperty({
    description: '주요 지연 사유 목록',
    type: [DelayReasonDto],
  })
  delayReasonList: DelayReasonDto[];

  @ApiProperty({
    description: '전체 지연 사유 발생 횟수',
    example: 42,
  })
  totalCount: number;
}
