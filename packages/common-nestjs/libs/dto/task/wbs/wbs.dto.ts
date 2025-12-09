import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';

export class WbsDto {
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

  @ApiProperty({
    example: 'project-12345',
    description: '프로젝트 UID',
  })
  projectUid: string;

  @ApiProperty({
    example: 'user-67890',
    description: '생성자 UID',
  })
  createrUid: string;

  @ApiProperty({
    example: '2023-10-01T12:00:00Z',
    description: '생성 날짜',
  })
  createdDate: Date;
}

export class WbsResponseDto extends ResponseDto {
  @ApiProperty({
    type: WbsDto,
    description: 'WBS 응답 데이터',
  })
  data: WbsDto;
}
