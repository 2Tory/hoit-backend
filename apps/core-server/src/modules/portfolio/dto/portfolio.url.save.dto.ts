// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum Imports
import Portfolio from '../domain/portfolio.entity';
import PortfolioUrl from '../domain/portfolio-url.entity';

// ** Pipe Imports
import { IsString } from 'class-validator';

export class RequestPortfolioUrlSaveDto {
  @ApiProperty({
    example: 'url 명',
    description: 'url 명',
  })
  @IsString()
  urlName: string;

  @ApiProperty({
    example: 'www.github.com',
    description: 'url 주소',
  })
  @IsString()
  urlPath: string;

  public toEntity(portfolio: Portfolio): PortfolioUrl {
    return new PortfolioUrl({
      portfolioId: portfolio,
      urlName: this.urlName,
      urlPath: this.urlPath,
    });
  }
}
