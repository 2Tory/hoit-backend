// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

import { ResponseDto } from '../../../types';
import { ThemeType } from '../../../enum/system/theme-type.enum';
import { FontSizeType } from '../../../enum/system/font-size-type.enum';

export class SystemThemeDto {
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
    example: ThemeType.DARK,
    description: '테마 타입',
    enum: ThemeType,
  })
  theme: ThemeType;

  @ApiProperty({
    example: FontSizeType.NORMAL,
    description: '보낸 요청',
    enum: FontSizeType,
  })
  fontSize: FontSizeType;
}

// ** PATCH : /api/v1/system/theme
export class SystemThemeResponseDto extends ResponseDto {
  @ApiProperty({
    type: SystemThemeDto,
    description: '응답 데이터',
  })
  data: SystemThemeDto;
}
