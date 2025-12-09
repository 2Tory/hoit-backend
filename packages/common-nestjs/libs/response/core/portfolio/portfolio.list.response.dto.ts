// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Enum, Entity Imports

// ** Pipe Imports
import { Expose, Type } from 'class-transformer';
import { ResponseDto } from '../../../types';
import { PortfolioBasicResponseDto } from './portfolio.response.dto';


export class PortfolioSimpleDto extends PortfolioBasicResponseDto {
  @ApiProperty({
    example: 'https://hoit/portfolioImage/1',
    description: '포트폴리오 url 리스트',
  })
  @Expose()
  portfolioImage: string;
}

export class PortfolioListDto {
  @ApiProperty({ example: 1, description: '유저 ID' })
  @Expose()
  userId: number;

  @ApiProperty({ example: true, description: '포트폴리오 공개여부' })
  @Expose()
  isPortfolio: boolean;

  @ApiProperty({
    description: '포트폴리오 리스트',
    type: [PortfolioSimpleDto],
  })
  @Expose()
  portfolios: PortfolioSimpleDto[];
}

// ** GET : /api/vi/portfolio/me
export class PortfolioListResponseDto extends ResponseDto {
  @ApiProperty({
    type: PortfolioListDto,
    description: '응답 데이터',
  })
  data: PortfolioListDto;
}