// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsString, Length, Matches } from 'class-validator';

export class RequestAwardsSaveDto {
  @ApiProperty({
    example: '수상명',
    description: '수상명',
  })
  @IsString()
  awards: string;

  @ApiProperty({
    example: '수상 내용',
    description: '수상 내용',
  })
  @IsString()
  awardsDetail: string;

  @ApiProperty({
    example: '수상 기관',
    description: '수상 기관',
  })
  @IsString()
  awardsOrganization: string;

  @ApiProperty({
    example: '2022-12',
    description: '수상일자',
  })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: '활동일자는 YYYY-MM 형식이어야 합니다.',
  })
  @Length(7)
  @IsString()
  awardsDate: string;
}
