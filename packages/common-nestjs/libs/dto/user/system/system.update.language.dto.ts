// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Enum Imports
import { LanguageType } from './../../../../../../apps/core-server/src/modules/system/enum/language-type.enum';

// ** Pipe Imports
import { IsEnum, IsOptional } from 'class-validator';

export class RequestSystemUpdateLanguageDto {
  @ApiProperty({
    example: LanguageType.KOREAN,
    description: '언어',
    enum: LanguageType,
  })
  @IsEnum(LanguageType)
  @IsOptional()
  language: LanguageType;

}
