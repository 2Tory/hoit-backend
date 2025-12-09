import { IsNumber } from 'class-validator';
// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Enum Imports
import { ThemeType } from '../../../enum/system/theme-type.enum';
import { FontSizeType } from '../../../enum/system/font-size-type.enum';

// ** Pipe Imports
import { IsEnum, IsOptional } from 'class-validator';

export class RequestSystemUpdateThemeDto {
  @ApiProperty({
    example: 1,
    description: '세팅 Id',
  })
  @IsNumber()
  settingId: number;

  @ApiProperty({
    example: ThemeType.DEVICE,
    description: '테마 타입',
    enum: ThemeType,
  })
  @IsEnum(ThemeType, {
    message: '테마 타입은 기기맞춤, 다크모드, 라이트모드로 입력해야 합니다.',
  })
  @IsOptional()
  theme: ThemeType;

  @ApiProperty({
    example: FontSizeType.NORMAL,
    description: '폰트 사이즈',
    enum: FontSizeType,
  })
  @IsEnum(FontSizeType, { message: '글자 크기는  보통, 크게, 더 크게로 입력해야 합니다.' })
  @IsOptional()
  fontSize: string;
}
