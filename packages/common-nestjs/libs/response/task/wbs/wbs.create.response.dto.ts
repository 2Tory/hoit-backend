import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';

export class WbsCreateDto {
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
    example: '67c528b9-dc3d-44ae-bfa5-a5d4804f2ab9',
    description: '생성자 UID',
  })
  createrUid: string;

  @ApiProperty({
    example: '홍길동',
    description: '생성자 이름',
  })
  createrName: string;

  @ApiProperty({
    example: '2023-10-01T12:00:00Z',
    description: '생성 날짜',
  })
  createdDate: Date;
}

export class WbsCreateDataDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    type: WbsCreateDto,
    description: 'WBS 생성 응답 데이터',
  })
  data: WbsCreateDto;
}

export class WbsCreateResponseDto extends ResponseDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    type: WbsCreateDto,
    description: 'WBS 생성 응답 데이터',
  })
  data: WbsCreateDto;
}
