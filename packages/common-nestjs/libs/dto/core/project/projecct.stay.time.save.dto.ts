// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class RequestProjectStayTimeSaveDto {
  @ApiProperty({
    description: '프로젝트 UID',
    example: '28731693-c4bc-4a7b-a00a-cae704825268',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  projectUid: string;

  @ApiProperty({
    description: '체류시간 (밀리초)',
    example: 5000,
  })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  @Type(() => Number)
  stayTime: number;

  @ApiProperty({
    description: '스와이프 여부 (일반 조회에서 상세 조회로 넘어갔는지)',
    example: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  @Type(() => Boolean)
  swipedSimpleToDetail: boolean;
}
