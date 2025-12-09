import { ApiProperty } from '@nestjs/swagger';
import { AlarmTypeEnum } from '../../../enum/alarm/alarm.type.enum';
import { ResponseDto } from '../../../types';

export class AlarmDto {
  @ApiProperty({
    example: 1,
    description: '알림 ID',
  })
  alarmId: number;

  @ApiProperty({
    example: 'project-12345',
    description: '프로젝트 UID',
  })
  projectUid: string;

  @ApiProperty({
    example: 'user-67890',
    description: '멤버 UID',
  })
  memberUid: string;

  @ApiProperty({
    example: 'COMMENT',
    description: '알림 타입',
    enum: AlarmTypeEnum,
  })
  type: AlarmTypeEnum;

  @ApiProperty({
    example: '새로운 댓글이 달렸습니다.',
    description: '알림 내용',
  })
  detail: string;

  @ApiProperty({
    example: false,
    description: '확인 여부',
    type: Boolean,
  })
  isChecked: boolean;

  @ApiProperty({
    example: '2024-01-01T12:00:00Z',
    description: '생성 일시',
  })
  createdDate: Date;
}

export class AlarmResponseDto extends ResponseDto {
  @ApiProperty({
    type: AlarmDto,
    description: '알림 응답 데이터',
  })
  data: AlarmDto;
}
