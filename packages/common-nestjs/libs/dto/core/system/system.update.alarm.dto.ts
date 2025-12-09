// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsBoolean, IsNumber, IsOptional } from 'class-validator';

export class RequestSystemUpdateAlarmDto {
  @ApiProperty({
    example: 1,
    description: '세팅 Id',
  })
  @IsNumber()
  settingId: number;

  @ApiProperty({
    example: true,
    description: '채팅 알림',
  })
  @IsBoolean()
  @IsOptional()
  chat: boolean;

  @ApiProperty({
    example: false,
    description: '보낸 요청',
  })
  @IsBoolean()
  @IsOptional()
  requestSent: boolean;

  @ApiProperty({
    example: true,
    description: '받은 요청',
  })
  @IsBoolean()
  @IsOptional()
  requestReceived: boolean;

  @ApiProperty({
    example: false,
    description: '프로젝트 추천',
  })
  @IsBoolean()
  @IsOptional()
  recommendedProject: boolean;
}
