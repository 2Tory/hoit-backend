// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber } from 'class-validator';

export class RequestSaveProposalDto {
  @IsNumber()
  @IsNotEmpty()
  engineerId: number;

  @IsNumber()
  @IsNotEmpty()
  projectId: number;

  @IsArray()
  @ArrayNotEmpty()
  @IsNumber({}, { each: true })
  partIds: number[];
}
