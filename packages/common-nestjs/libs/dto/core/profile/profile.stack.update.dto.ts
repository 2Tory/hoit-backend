// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum Imports
import { RequestProfileStackSaveDto } from './profile.stack.save.dto';

// ** Pipe Imports
import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export class RequestProfileStackUpdateDto extends RequestProfileStackSaveDto {

  @ApiProperty({
    example: false,
    description: '삭제 여부',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isDeleted: boolean;
}
