// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Enum Imports
import { ThemeType } from '../../../enum/system/theme-type.enum';
import { FontSizeType } from '../../../enum/system/font-size-type.enum';

// ** Pipe Imports
import { IsEnum, IsOptional } from 'class-validator';

export class RequestSystemUpdateThemeDto {
  @ApiProperty({
    example: ThemeType.DEVICE,
    description: '테마 타입',
    enum: ThemeType,
  })
  @IsEnum(ThemeType)
  @IsOptional()
  theme: ThemeType;

  @ApiProperty({
    example: FontSizeType.NORMAL,
    description: '폰트 사이즈',
    enum: FontSizeType,
  })
  @IsEnum(FontSizeType)
  @IsOptional()
  fontSize: string;
}
