// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

import { ResponseDto } from '../../../types/index';
import { LanguageType } from '../../../enum/system/language-type.enum';

export class SystemLanguageDto {
  @ApiProperty({
    example: 1,
    description: '세팅 Id',
  })
  settingId: number;

  @ApiProperty({
    example: 1,
    description: '유저 Id',
  })
  userId: number;

  @ApiProperty({
    example: LanguageType.KOREAN,
    description: '프로젝트 추천',
    enum: LanguageType
  })
  language: LanguageType;
}

// ** PATCH : /api/v1/system/language
export class SystemLanguageResponseDto extends ResponseDto {
  @ApiProperty({
    type: SystemLanguageDto,
    description: '응답 데이터',
  })
  data: SystemLanguageDto;
}
