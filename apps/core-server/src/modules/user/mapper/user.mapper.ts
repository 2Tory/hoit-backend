import { RequestUserUpdateDto } from 'common-nestjs';

// ** Dto, Enum, Entity Imports
import { RequestIsPortfolioDto } from 'common-nestjs';
import User from '../domain/user.entity';

export class UserMapper {
  public toEntityFromSaveUser(
    userId: number,
    dto: RequestUserUpdateDto
  ): User {
    return new User({
      userId: userId,
      name: dto.name,
      phoneNumber: dto.phoneNumber,
      birth: dto.birth,

    })
  }
  public toEntityFromIsPortfolio(
    userId: number,
    dto: RequestIsPortfolioDto,
  ): User {
    return new User({
      userId,
      isPortfolio: dto.isPortfolio,
    });
  }
}
