import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';

export class ProjectStayTimeDto {
  @ApiProperty({
    example: 1,
    description: '프로젝트 체류시간 ID',
  })
  projectStayTimeId: number;

  @ApiProperty({
    example: 1,
    description: '프로젝트 ID',
  })
  projectId: number;

  @ApiProperty({
    example: '28731693-c4bc-4a7b-a00a-cae704825268',
    description: '프로젝트 UID',
  })
  projectUid: string;

  @ApiProperty({
    example: 5000,
    description: '체류시간 (밀리초)',
  })
  stayTime: number;

  @ApiProperty({
    example: true,
    description: '스와이프 여부 (일반 조회에서 상세 조회로 넘어갔는지)',
  })
  swipedSimpleToDetail: boolean;
}

export class ProjectStayTimeResponseDto extends ResponseDto {
  @ApiProperty({ type: ProjectStayTimeDto })
  data: ProjectStayTimeDto;
}
