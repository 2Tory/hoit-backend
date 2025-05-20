// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum Imports
import { RequestProfileStackSaveDto } from './profile.stack.save.dto';

// ** Pipe Imports
import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export class RequestProfileStackUpdateDto extends RequestProfileStackSaveDto {
  @ApiProperty({
    example: 1,
    description: '프로필 스택 Id (기존 데이터가 있을 경우)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  profileStackId: number;

  @ApiProperty({
    example: false,
    description: '삭제 여부',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isDeleted: boolean;
}
