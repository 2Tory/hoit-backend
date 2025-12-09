// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum Imports

// ** Pipe Imports
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export class RequestProjectStackSaveDto {
  @ApiProperty({
    example: 1,
    description: '스택ID',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  stackId?: number;

  @ApiProperty({
    example: 'nestjs',
    description: '스택명',
    required: false,
  })
  @IsOptional()
  @IsString()
  stack?: string;
}
