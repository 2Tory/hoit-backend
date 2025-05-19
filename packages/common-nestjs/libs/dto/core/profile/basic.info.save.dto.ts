// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum, dto Imports

// ** Pipe Imports
import { IsDateString, IsNumber, IsString } from 'class-validator';

export class RequestBasicInfoSaveDto {
  @ApiProperty({ example: 1, description: '유저 Id' })
  @IsNumber()
  userId: number;

  @ApiProperty({
    example: '이름',
    description: '이름',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: '010-1111-2222',
    description: '핸드폰번호',
  })
  @IsString()
  phoneNumber: string;

  @ApiProperty({
    example: '2002-01-11',
    description: '생년월일',
  })
  @IsDateString()
  birth: string;

}