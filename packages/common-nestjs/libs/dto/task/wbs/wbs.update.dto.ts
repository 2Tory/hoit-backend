import { ApiProperty } from '@nestjs/swagger';
import { Wbs1DepthDto } from '../../../response/task/wbs/wbs.get.response.dto';

export class RequestWbsUpdateDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '67c528b9-dc3d-44ae-bfa5-a5d4804f2ab9',
  })
  projectUid: string;

  @ApiProperty({
    description: 'wbs id',
    example: 1,
  })
  wbsId: number;

  @ApiProperty({
    description: 'wbs 내용',
    example: Wbs1DepthDto,
  })
  wbs: Wbs1DepthDto[];
}
