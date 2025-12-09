// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Enum, Entity Imports
import { RequestPortfolioImageUpdateDto } from './portfolio.image.update.dto';
import { RequestPortfolioUrlUpdateDto } from './portfolio.url.update.dto';
import { PortfolioBasicDto } from './portfolio.basic.dto';

// ** Pipe Imports
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsNumber,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { RequestPortfolioPositionUpdateDto } from './portfolio.position.update.dto';
import { RequestPortfolioStackUpdateDto } from './portfolio.stack.dto';

export class RequestPortfolioUpdateDto extends PortfolioBasicDto {
  @ApiProperty({
    example: 1,
    description: '포트폴리오 Id',
  })
  @IsNumber()
  portfolioId: number;

  @ApiProperty({
    description: '포트폴리오 url 리스트',
    type: [RequestPortfolioUrlUpdateDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestPortfolioUrlUpdateDto)
  @ArrayMaxSize(5, { message: '포트폴리오 URL은 최대 5개까지만 허용됩니다.' })
  urls: RequestPortfolioUrlUpdateDto[];

  @ApiProperty({
    description: '포트폴리오 포지션 리스트',
    type: [RequestPortfolioPositionUpdateDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestPortfolioPositionUpdateDto)
  positions?: RequestPortfolioPositionUpdateDto[];

  @ApiProperty({
    description: '포트폴리오 스택 리스트',
    type: [RequestPortfolioStackUpdateDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestPortfolioStackUpdateDto)
  stacks?: RequestPortfolioStackUpdateDto[];

  @ApiProperty({
    description: '포트폴리오 이미지 url 리스트',
    type: [RequestPortfolioImageUpdateDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestPortfolioImageUpdateDto)
  @ArrayMaxSize(10, {
    message: '포트폴리오 이미지는 최대 10개까지만 허용됩니다.',
  })
  portfolioImages: RequestPortfolioImageUpdateDto[];
}
