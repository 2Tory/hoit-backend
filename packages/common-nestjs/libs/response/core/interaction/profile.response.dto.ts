import { BaseProfileDto } from './base.profile.dto';
// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Enum, Entity Imports

// ** Pipe Imports
import { ResponseDto } from '../../../types';


export class LikeProfileDto extends BaseProfileDto{}
export class BlockProfileDto extends BaseProfileDto {}


// ** GET : /api/vi/interaction/like/project
export class LikeProfileResponseDto extends ResponseDto {
  @ApiProperty({
    type: LikeProfileDto,
    description: '응답 데이터',
  })
  data: LikeProfileDto[];
}
