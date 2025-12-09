import { ApiProperty } from '@nestjs/swagger';

import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ContentStatusEnum } from '../../../enum/content/content.status.enum';

export class TicketUpdateDto {
  @ApiProperty({
    example: 1,
    description: '티켓 Id',
  })
  ticketId: number | null;

  @ApiProperty({
    example: '티켓 제목',
    description: '티켓 제목',
  })
  title: string;

  @ApiProperty({
    example: 'part',
    description: 'part',
  })
  part: string;

  @ApiProperty({
    example: 'division',
    description: 'division',
  })
  division: string;

  @ApiProperty({
    example: '2025-01-01',
    description: '시작일',
    nullable: true,
  })
  startDate: Date | null;

  @ApiProperty({
    example: '2025-01-01',
    description: '종료일',
    nullable: true,
  })
  endDate: Date | null;

  @ApiProperty({
    example: '67c528b9-dc3d-44ae-bfa5-a5d4804f2ab9',
    description: '작업자 UID',
    nullable: true,
  })
  workerUid: string | null;

  @ApiProperty({
    example: '홍길동',
    description: '작업자 이름',
    nullable: true,
  })
  workerName: string | null;

  @ApiProperty({
    example: 'WAIT',
    description: '티켓 상태',
  })
  status: ContentStatusEnum;
}

export class RequestWbsUpdateDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '67c528b9-dc3d-44ae-bfa5-a5d4804f2ab9',
  })
  @IsNotEmpty()
  @IsString()
  projectUid: string;

  @ApiProperty({
    description: 'wbs id',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  wbsId: number;

  @ApiProperty({
    type: [TicketUpdateDto],
    description: 'wbs 내용',
  })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TicketUpdateDto)
  wbs: TicketUpdateDto[];
}
