// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsBoolean, IsNumber, IsOptional, IsString, Length } from 'class-validator';
import Portfolio from '../domain/portfolio.entity';
import PortfolioImage from '../domain/portfolio-image.entity';
import PortfolioStack from '../domain/portfolio-stack.entity';
import PortfolioPosition from '../domain/portfolio-position.entity';

export class RequestPortfolioPositionUpdateDto {
  @ApiProperty({
    example: 1,
    description: '포트폴리오 포지션 Id (기존 데이터가 있을 경우)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  portfolioPositionId: number;

  @ApiProperty({
    example: '기획',
    description: '포지션',
  })
  @IsString()
  @Length(1, 50, { each: true, message: '각 포지션은 50자 이내여야 합니다.' })
  position: string;

  @ApiProperty({
    example: false,
    description: '삭제 여부',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isDeleted: boolean;

  public toEntity(portfolio: Portfolio): PortfolioPosition {
    return new PortfolioPosition({
      portfolioId: portfolio,
      portfolioPositionId: this.portfolioPositionId,
      position: this.position,
      isDeleted: this.isDeleted,
    });
  }
}
