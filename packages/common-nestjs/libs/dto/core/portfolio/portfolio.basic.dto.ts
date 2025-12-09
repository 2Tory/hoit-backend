// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Enum, Entity Imports

// ** Pipe Imports
import {
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';

export class PortfolioBasicDto {
  @ApiProperty({
    example: '포트폴리오 제목',
    description: '포트폴리오 제목',
    maxLength: 10,
  })
  @Length(1, 10, {
    message: '포트폴리오 제목은 10자 이내로 작성 부탁드립니다.',
  })
  @IsString()
  portfolioTitle: string;

  @ApiProperty({
    example: 5,
    description: '포트폴리오 참여인원',
  })
  @IsNumber()
  personnal: number;

  @ApiProperty({
    example: '2020-01',
    description: '시작년월',
  })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: '시작일자는 YYYY-MM 형식이어야 합니다.',
  })
  @IsString()
  startPeriod: string;

  @ApiProperty({
    example: '2022-12',
    description: '종료년월',
    required: false,
  })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: '종료일자는 YYYY-MM 형식이어야 합니다.',
  })
  @IsOptional()
  @IsString()
  endPeriod: string;

  @ApiProperty({
    example: '포트폴리오 설명',
    description: '포트폴리오 설명',
    maxLength: 500,
  })
  @Length(1, 500, {
    message: '포트폴리오 설명은 500자 이내로 작성 부탁드립니다.',
  })
  @IsString()
  description: string;

  @ApiProperty({
    example: '포트폴리오 배포 중 - https://www.naver.com',
    description: '포트폴리오 배포현황',
    maxLength: 100,
    required: false,
  })
  @IsOptional()
  @Length(1, 100, {
    message: '배포현황은 100자 이내로 작성 부탁드립니다.',
  })
  @IsString()
  deployment?: string;

  @ApiProperty({
    example: '포트폴리오 성과',
    description: '포트폴리오 성과',
    maxLength: 500,
    required: false,
  })
  @Length(1, 500, {
    message: '성과는 500자 이내로 작성 부탁드립니다.',
  })
  @IsOptional()
  @IsString()
  performance: string;
}
