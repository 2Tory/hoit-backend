// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Entity Imports
import Portfolio from '../domain/portfolio.entity';
import PortfolioImage from '../domain/portfolio-image.entity';

// ** Pipe Imports
import { IsBoolean, IsNumber, IsOptional } from 'class-validator';
import { RequestPortfolioImageSaveDto } from './portfolio.image.save.dto';

export class RequestPortfolioImageUpdateDto extends RequestPortfolioImageSaveDto {
  @ApiProperty({
    example: 1,
    description: '포트폴리오 이미지 Id (기존 데이터가 있을 경우)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  portfolioImageId: number;

  @ApiProperty({
    example: false,
    description: '삭제 여부',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isDeleted: boolean;

  public toEntity(portfolio: Portfolio): PortfolioImage {
    return new PortfolioImage({
      portfolioId: portfolio,
      portfolioImageId: this.portfolioImageId,
      imageFileName: this.imageFileName,
      imageFilePath: this.imageFilePath,
      isDeleted: this.isDeleted,
    });
  }
}
