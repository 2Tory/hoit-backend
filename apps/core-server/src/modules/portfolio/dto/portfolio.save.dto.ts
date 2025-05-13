// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Enum, Entity Imports
import { RequestPortfolioImageSaveDto } from './portfolio.image.save.dto';
import Portfolio from '../domain/portfolio.entity';
import User from '../../user/domain/user.entity';
import { PortfolioBasicDto } from './portfolio.basic.dto';
import { RequestPortfolioUrlSaveDto } from './portfolio.url.save.dto';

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
import { Type } from 'class-transformer';

export class RequestPortfolioSaveDto extends PortfolioBasicDto {
  @ApiProperty({
    description: '포트폴리오 url 리스트',
    type: [RequestPortfolioUrlSaveDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestPortfolioUrlSaveDto)
  @ArrayMaxSize(5, { message: '포트폴리오 URL은 최대 5개까지만 허용됩니다.' })
  urls: RequestPortfolioUrlSaveDto[];

  @ApiProperty({
    example: ['개발 PM', '기획 PL'],
    description: '포트폴리오 포지션 리스트',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1, {
    message: '포트폴리오 포지션은 최소 1개 이상이어야 합니다.',
  })
  @Length(1, 50, { each: true, message: '각 포지션은 50자 이내여야 합니다.' })
  positions: string[];

  @ApiProperty({
    example: ['백엔드', '디자인'],
    description: '포트폴리오 스택 리스트',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1, { message: '포트폴리오 스택은 최소 1개 이상이어야 합니다.' })
  stacks: string[];

  @ApiProperty({
    description: '포트폴리오 이미지 url 리스트',
    type: [RequestPortfolioImageSaveDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestPortfolioImageSaveDto)
  @ArrayMaxSize(10, {
    message: '포트폴리오 이미지는 최대 10개까지만 허용됩니다.',
  })
  portfolioImages: RequestPortfolioImageSaveDto[];

  public toEntity(user: User, displayOrder?: number): Portfolio {
    return new Portfolio({
      portfolioTitle: this.portfolioTitle,
      personnal: this.personnal,
      startPeriod: this.startPeriod,
      endPeriod: this.endPeriod,
      description: this.description,
      deployment: this.deployment,
      performance: this.performance,
      userId: user,
      displayOrder: displayOrder
    });
  }
}
