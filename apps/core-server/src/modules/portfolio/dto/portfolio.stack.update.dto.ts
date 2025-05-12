// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsBoolean, IsNumber, IsOptional, IsString, Length } from 'class-validator';
import Portfolio from '../domain/portfolio.entity';
import PortfolioImage from '../domain/portfolio-image.entity';
import PortfolioStack from '../domain/portfolio-stack.entity';

export class RequestPortfolioStackUpdateDto {
  @ApiProperty({
    example: 1,
    description: '포트폴리오 스택 Id (기존 데이터가 있을 경우)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  portfolioStackId?: number;

  @ApiProperty({
    example: '자바',
    description: '기술 스택',
  })
  @IsString()
  stack: string;

  @ApiProperty({
    example: false,
    description: '삭제 여부',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;

  public toEntity(portfolio: Portfolio): PortfolioStack {
    return new PortfolioStack({
      portfolioId: portfolio,
      portfolioStackId: this.portfolioStackId,
      stack: this.stack,
      isDeleted: this.isDeleted,
    });
  }
}
