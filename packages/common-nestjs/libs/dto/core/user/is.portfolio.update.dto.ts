// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Enum, Entity Imports

// ** Pipe Imports
import { IsBoolean } from 'class-validator';

export class RequestIsPortfolioDto {
  @ApiProperty({
    example: true,
    description: '포트폴리오 공개여부',
  })
  @IsBoolean()
  isPortfolio: boolean;
}
