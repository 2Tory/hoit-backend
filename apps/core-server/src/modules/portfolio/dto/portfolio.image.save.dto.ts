// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsOptional, IsString, Length } from 'class-validator';
import Portfolio from '../domain/portfolio.entity';
import PortfolioImage from '../domain/portfolio-image.entity';

export class RequestPortfolioImageSaveDto {
  @ApiProperty({
    example: '이미지/파일 명',
    description: '이미지/파일 명',
    maxLength: 100,
  })
  @IsString()
  @Length(1, 100, { message: '이미지/파일 명은 100자 이내여야 합니다.' })
  imageFileName: string;

  @ApiProperty({
    example: 'https://minio.com/portfolio/images/aaa.img',
    description: '이미지/파일 경로',
    maxLength: 255,
  })
  @Length(1, 255, {
    message: '이미지/파일 경로는 255자 이내여야 합니다.',
  })
  @IsOptional()
  @IsString()
  imageFilePath: string;

  public toEntity(portfolio: Portfolio): PortfolioImage {
    return new PortfolioImage({
      portfolioId: portfolio,
      imageFileName: this.imageFileName,
      imageFilePath: this.imageFilePath
    });
  }
}
