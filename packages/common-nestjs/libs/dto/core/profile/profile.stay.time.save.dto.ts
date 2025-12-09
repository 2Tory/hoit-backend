// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsBoolean, IsNotEmpty, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class RequestProfileStayTimeSaveDto {
  @ApiProperty({
    description: '프로필 ID (사용자가 본 엔지니어의 프로필 ID)',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  profileId: number;

  @ApiProperty({
    description: '체류시간 (밀리초)',
    example: 5000,
  })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  @Type(() => Number)
  stayTime: number;

  @ApiProperty({
    description: '스와이프 여부 (영상에서 일반 조회로 넘어갔는지)',
    example: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  @Type(() => Boolean)
  swipedVideoToSimple: boolean;

  @ApiProperty({
    description: '스와이프 여부 (일반 조회에서 상세 조회로 넘어갔는지)',
    example: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  @Type(() => Boolean)
  swipedSimpleToDetail: boolean;
}
