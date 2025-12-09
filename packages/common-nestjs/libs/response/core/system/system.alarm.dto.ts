// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

import { ResponseDto } from '../../../types/index';

export class SystemAlarmDto {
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
    example: true,
    description: '채팅 알림',
  })
  chat: boolean;

  @ApiProperty({
    example: false,
    description: '보낸 요청',
  })
  requestSent: boolean;

  @ApiProperty({
    example: true,
    description: '받은 요청',
  })
  requestReceived: boolean;

  @ApiProperty({
    example: false,
    description: '프로젝트 추천',
  })
  recommendedProject: boolean;
}

// ** PATCH : /api/v1/system/push
export class SystemAlarmResponseDto extends ResponseDto {
  @ApiProperty({
    type: SystemAlarmDto,
    description: '응답 데이터',
  })
  data: SystemAlarmDto;
}
