import { RequestUserSimpleUpdateDto, RequestUserUpdateDto } from 'common-nestjs';

// ** Dto, Enum, Entity Imports
import { RequestIsPortfolioDto } from 'common-nestjs';
import User from '../domain/user.entity';
import { plainToInstance } from 'class-transformer';

export class UserMapper {

  
  public toEntityFromUser(
    userId: number,
    dto: RequestUserUpdateDto | RequestUserSimpleUpdateDto
  ): User {
    return plainToInstance(User, {userId, ...dto})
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
