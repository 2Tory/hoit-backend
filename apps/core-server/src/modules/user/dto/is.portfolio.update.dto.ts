// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Enum, Entity Imports

// ** Pipe Imports
import { IsBoolean } from 'class-validator';
import User from '../domain/user.entity';

export class RequestIsPortfolioDto {
  @ApiProperty({
    example: true,
    description: '포트폴리오 공개여부',
  })
  @IsBoolean()
  isPortfolio: boolean;

  public toEntity(userId: number): User {
    return new User({
      userId: userId,
      isPortfolio: this.isPortfolio,
    });
  }
}
