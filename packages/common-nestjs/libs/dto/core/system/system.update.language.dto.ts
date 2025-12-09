// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Enum Imports
import { LanguageType } from '../../../enum/system/language-type.enum';

// ** Pipe Imports
import { IsEnum, IsNumber, IsOptional } from 'class-validator';

export class RequestSystemUpdateLanguageDto {
    @ApiProperty({
      example: 1,
      description: '세팅 Id',
    })
    @IsNumber()
    settingId: number;

  @ApiProperty({
    example: LanguageType.KOREAN,
    description: '언어',
    enum: LanguageType,
  })
  @IsEnum(LanguageType, {message: '언어는 한국어, 영어 선택이 가능합니다.'})
  @IsOptional()
  language: LanguageType;

}
