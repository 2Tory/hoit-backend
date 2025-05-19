
// ** Dto, Enum, Entity Imports
import { RequestIsPortfolioDto } from 'common-nestjs';
import User from '../domain/user.entity';

export class UserMapper {
  static toEntityFromIsPortfolioDto(
    userId: number,
    dto: RequestIsPortfolioDto,
  ): User {
    return new User({
      userId,
      isPortfolio: dto.isPortfolio,
    });
  }
}
