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

export class ProfileStayTimeListDto {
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
    example: 1,
    description: '사용자 ID',
  })
  userId: number;

  @ApiProperty({
    example: '28731693-c4bc-4a7b-a00a-cae704825268',
    description: '사용자 UID',
  })
  userUid: string;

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

export class ProfileStayTimeListResponseDto extends ResponseDto {
  @ApiProperty({
    type: ProfileStayTimeListDto,
    isArray: true,
    description: '프로필 체류시간 리스트',
  })
  data: ProfileStayTimeListDto[];
}
