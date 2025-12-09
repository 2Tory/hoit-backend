// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum Imports

// ** Pipe Imports
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';
import { RequestPortfolioUrlSaveDto } from './portfolio.url.save.dto';

export class RequestPortfolioUrlUpdateDto extends RequestPortfolioUrlSaveDto {
  @ApiProperty({
    example: 1,
    description: '포트폴리오 url Id (기존 데이터가 있을 경우)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  portfolioUrlId: number;

  @ApiProperty({
    example: false,
    description: '삭제 여부',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isDeleted: boolean;
}
