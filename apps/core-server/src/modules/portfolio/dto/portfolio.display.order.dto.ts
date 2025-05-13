// ** Swagger Imports
import { ApiConsumes, ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsArray, IsNumber, IsOptional, ValidateNested } from 'class-validator';
import User from '../../user/domain/user.entity';
import Portfolio from '../domain/portfolio.entity';
import { Type } from 'class-transformer';

export class PortfolioDisplayOrderDto {
  @ApiProperty({
    example: 1,
    description: '포트폴리오 Id',
  })
  @IsNumber()
  portfolioId: number;

  @ApiProperty({
    example: 1,
    description: '포트폴리오 순서',
  })
  @IsNumber()
  displayOrder: number;

  public toEntity(user: User): Portfolio {
    return new Portfolio({
      userId: user,
      portfolioId: this.portfolioId,
      displayOrder: this.displayOrder
    })
  }
}

export class RequestPortfolioDisplayOrderUpdateDto {
  @ApiProperty({
    description: '포트폴리오 리스트',
    type: [PortfolioDisplayOrderDto],
  })
  @IsArray()
  @ValidateNested({each: true})
  @Type(() => PortfolioDisplayOrderDto)
  portfolios: PortfolioDisplayOrderDto[];
}
