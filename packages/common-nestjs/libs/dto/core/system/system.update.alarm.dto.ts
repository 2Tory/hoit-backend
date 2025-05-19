// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsBoolean, IsOptional } from 'class-validator';

export class RequestSystemUpdateAlarmDto {
  @ApiProperty({
    example: true,
    description: '채팅 알림',
  })
  @IsBoolean()
  @IsOptional()
  isChatting: boolean;

  @ApiProperty({
    example: false,
    description: '보낸 요청',
  })
  @IsBoolean()
  @IsOptional()
  isSend: boolean;

  @ApiProperty({
    example: true,
    description: '받은 요청',
  })
  @IsBoolean()
  @IsOptional()
  isReceive: boolean;

  @ApiProperty({
    example: false,
    description: '프로젝트 추천',
  })
  @IsBoolean()
  @IsOptional()
  isProjectRecommendation: boolean;
}
