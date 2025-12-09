// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Enum, Entity Imports

// ** Pipe Imports
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
  ValidateNested,
} from 'class-validator';
import { Expose, Type } from 'class-transformer';
import { PortfolioPositionResponseDto } from './portfolio.position.response.dto';
import { PortfolioImageResponseDto } from './portfolio.image.response.dto';
import { PortfolioStackResponseDto } from './portfolio.stack.response.dto';
import { ResponseDto } from '../../../types';
import { PortfolioUrlResponseDto } from './portfolio.url.response.dto';

export class PortfolioBasicResponseDto {
  @ApiProperty({ example: 1, description: '포트폴리오 ID' })
  @Expose()
  portfolioId: number;

  @ApiProperty({
    example: '포트폴리오 제목',
    description: '포트폴리오 제목',
  })
  @Expose()
  portfolioTitle: string;

  @ApiProperty({
    example: '2020-01',
    description: '시작년월',
  })
  @Expose()
  startPeriod: string;

  @ApiProperty({
    example: '2022-12',
    description: '종료년월',
  })
  @Expose()
  endPeriod: string;

  @ApiProperty({
    example: '포트폴리오 설명',
    description: '포트폴리오 설명',
  })
  @Expose()
  description: string;

  @ApiProperty({ example: 1, description: '포트폴리오 순서' })
  @Expose()
  displayOrder: number;
}

export class PortfolioDto extends PortfolioBasicResponseDto {
  @ApiProperty({ example: 1, description: '유저 ID' })
  @Expose()
  userId: number;
  
  @ApiProperty({
    example: 5,
    description: '포트폴리오 참여인원',
  })
  @Expose()
  personnal: number;

  @ApiProperty({
    example: '포트폴리오 배포 중 - https://www.naver.com',
    description: '포트폴리오 배포현황',
  })
  @Expose()
  deployment: string;

  @ApiProperty({
    example: '포트폴리오 성과',
    description: '포트폴리오 성과',
    maxLength: 500,
  })
  @Expose()
  performance: string;

  @ApiProperty({
    description: '포트폴리오 포지션 리스트',
    type: [PortfolioPositionResponseDto],
  })
  @Expose()
  positions: PortfolioPositionResponseDto[];

  @ApiProperty({
    description: '포트폴리오 스택 리스트',
    type: [PortfolioStackResponseDto],
  })
  @Expose()
  stacks: PortfolioStackResponseDto[];

  @ApiProperty({
    description: '포트폴리오 이미지 url 리스트',
    type: [PortfolioImageResponseDto],
  })
  @Expose()
  portfolioImages: PortfolioImageResponseDto[];

  @ApiProperty({
    description: '포트폴리오 url 리스트',
    type: [PortfolioUrlResponseDto],
  })
  @Expose()
  urls: PortfolioUrlResponseDto[];
}

// ** POST, PATCH : /api/v1/portfolio
// ** GET : /api/vi/portfolio/{portfolioId}
export class PortfolioResponseDto extends ResponseDto {
  @ApiProperty({
    type: PortfolioDto,
    description: '응답 데이터',
  })
  data: PortfolioDto;
}