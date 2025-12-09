// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsOptional, IsString, Length } from 'class-validator';
import Portfolio from '../../../../../../apps/core-server/src/modules/portfolio/domain/portfolio.entity';
import PortfolioImage from '../../../../../../apps/core-server/src/modules/portfolio/domain/portfolio-image.entity';
import { Expose } from 'class-transformer';

export class PortfolioImageResponseDto {
  @ApiProperty({
    example: 1,
    description: '포트폴리오이미지/파일 ID',
  })
  @Expose()
  portfolioImageId: number;

  @ApiProperty({
    example: '이미지/파일 명',
    description: '이미지/파일 명',
  })
  @Expose()
  imageFileName: string;

  @ApiProperty({
    example: 'https://minio.com/portfolio/images/aaa.img',
    description: '이미지/파일 경로',
    maxLength: 255,
  })
  @Length(1, 255, {
    message: '이미지/파일 경로는 255자 이내여야 합니다.',
  })
  @Expose()
  @IsString()
  imageFilePath: string;
}
