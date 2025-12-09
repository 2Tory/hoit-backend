import { ResponseDto } from '../../../types';
import { ApiProperty } from '@nestjs/swagger';

export class WbsDivisionDto {
  @ApiProperty({
    description: 'division',
    example: '개발',
  })
  division: string;
}

export class WbsPartDto {
  @ApiProperty({
    description: 'part',
    example: '기획',
  })
  part: string;

  @ApiProperty({
    description: 'division',
    type: [WbsDivisionDto],
  })
  divisionList: WbsDivisionDto[];
}

export class WbsListDto {
  @ApiProperty({
    description: 'wbs id',
    example: 1,
  })
  wbsId: number;

  @ApiProperty({
    description: 'wbs',
    type: [WbsPartDto],
  })
  partList: WbsPartDto[];
}

export class TaskGetCreateDataDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    description: 'wbs',
    type: [WbsListDto],
  })
  wbsList: WbsListDto[];
}

export class TaskGetCreateDataResponseDto extends ResponseDto {
  @ApiProperty({
    description: '업무 생성 데이터',
    type: TaskGetCreateDataDto,
  })
  data: TaskGetCreateDataDto;
}
