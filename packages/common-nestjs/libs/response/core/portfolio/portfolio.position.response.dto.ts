// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

// ** Pipe Imports

export class PortfolioPositionResponseDto {
  @ApiProperty({
    example: 1,
    description: '포트폴리오 포지션 Id (기존 데이터가 있을 경우)',
  })
  @Expose()
  portfolioPositionId: number;

  @ApiProperty({
    example: '기획',
    description: '포지션',
  })
  @Expose()
  position: string;

}
