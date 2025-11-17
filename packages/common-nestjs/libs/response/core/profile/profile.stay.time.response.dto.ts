import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';

export class ProfileStayTimeDto {
  @ApiProperty({
    example: 1,
    description: '프로필 체류시간 ID',
  })
  profileStayTimeId: number;

  @ApiProperty({
    example: 1,
    description: '프로필 ID',
  })
  profileId: number;

  @ApiProperty({
    example: 5000,
    description: '체류시간 (밀리초)',
  })
  stayTime: number;

  @ApiProperty({
    example: true,
    description: '스와이프 여부 (영상에서 일반 조회로 넘어갔는지)',
  })
  swipedVideoToSimple: boolean;

  @ApiProperty({
    example: true,
    description: '스와이프 여부 (일반 조회에서 상세 조회로 넘어갔는지)',
  })
  swipedSimpleToDetail: boolean;
}

export class ProfileStayTimeResponseDto extends ResponseDto {
  @ApiProperty({ type: ProfileStayTimeDto })
  data: ProfileStayTimeDto;
}
