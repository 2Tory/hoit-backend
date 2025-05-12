// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Enum, Entity Imports
import { RequestPortfolioImageUpdateDto } from './portfolio.image.update.dto';
import Portfolio from '../domain/portfolio.entity';
import User from '../../user/domain/user.entity';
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
import { RequestPortfolioStackUpdateDto } from './portfolio.stack.update.dto';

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
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestPortfolioPositionUpdateDto)
  @ArrayMinSize(1, {
    message: '포트폴리오 포지션은 최소 1개 이상이어야 합니다.',
  })
  positions: RequestPortfolioPositionUpdateDto[];

  @ApiProperty({
    description: '포트폴리오 스택 리스트',
    type: [RequestPortfolioStackUpdateDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestPortfolioStackUpdateDto)
  @ArrayMinSize(1, { message: '포트폴리오 스택은 최소 1개 이상이어야 합니다.' })
  stacks: RequestPortfolioStackUpdateDto[];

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

  public toEntity(user: User): Portfolio {
    return new Portfolio({
      portfolioId: this.portfolioId,
      portfolioTitle: this.portfolioTitle,
      personnal: this.personnal,
      startPeriod: this.startPeriod,
      endPeriod: this.endPeriod,
      description: this.description,
      deployment: this.deployment,
      performance: this.performance,
      userId: user,
    });
  }
}
