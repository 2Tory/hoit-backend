import { ResponseDto } from '../../../types';
import { ApiProperty } from '@nestjs/swagger';

export class WbsChangeNameDto {
  @ApiProperty({
    example: '67c528b9-dc3d-44ae-bfa5-a5d4804f2ab9',
    description: '프로젝트 UID',
  })
  projectUid: string;

  @ApiProperty({
    example: 1,
    description: 'WBS Id',
  })
  wbsId: number;

  @ApiProperty({
    example: '프로젝트 WBS',
    description: 'WBS 제목',
  })
  title: string;
}

export class WbsChangeNameResponseDto extends ResponseDto {
  @ApiProperty({
    type: WbsChangeNameDto,
    description: 'WBS 제목 변경 응답 데이터',
  })
  data: WbsChangeNameDto;
}
