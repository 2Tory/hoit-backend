// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsEnum, IsNotEmpty } from 'class-validator';
import { ExitReasonType } from '../../../enum/system/exit-reason-type.enum';

export class RequestUserDeleteDto {
  @ApiProperty({
    example: '원하는 엔지니어가 없습니다',
    description: '탈퇴 사유',
    enum: ExitReasonType,
  })
  @IsEnum(ExitReasonType)
  @IsNotEmpty({ message: '탈퇴 사유를 선택해 주세요.' })
  exitReason: ExitReasonType;
}
