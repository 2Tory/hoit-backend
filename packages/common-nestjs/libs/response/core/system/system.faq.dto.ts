// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

import { ResponseDto } from '../../../types/index';
import { Expose } from 'class-transformer';

export class SystemFaqDto {
  @ApiProperty({
    example: 1,
    description: 'faq Id',
  })
  @Expose()
  faqId: number;

  @ApiProperty({
    example: '질문질문',
    description: '질문',
  })
  @Expose()
  question: string;

  @ApiProperty({
    example: '답변답변',
    description: '답변',
  })
  @Expose()
  answer: string;
}

// ** GET : /api/v1/system/faq
export class SystemFaqResponseDto extends ResponseDto {
  @ApiProperty({
    type: SystemFaqDto,
    description: '응답 데이터',
  })
  data: SystemFaqDto[];
}
