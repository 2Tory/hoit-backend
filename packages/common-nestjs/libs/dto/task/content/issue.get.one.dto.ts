import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { IsNumber } from 'class-validator';

export class IssueGetOneDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsString()
  projectUid: string;

  @ApiProperty({
    description: '이슈 id',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  issueId: number;
}
