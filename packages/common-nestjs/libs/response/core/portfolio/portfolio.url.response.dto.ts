// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

// ** enum Imports
// ** Pipe Imports
import { IsString } from 'class-validator';

export class PortfolioUrlResponseDto {
  @Expose()
  @ApiProperty({
    example: 1,
    description: '포트폴리오 url Id (기존 데이터가 있을 경우)',
  })
  portfolioUrlId: number;

  @Expose()
  @ApiProperty({
    example: 'url 명',
    description: 'url 명',
  })
  @IsString()
  urlName: string;

  @Expose()
  @ApiProperty({
    example: 'www.github.com',
    description: 'url 주소',
  })
  @IsString()
  urlPath: string;
}
