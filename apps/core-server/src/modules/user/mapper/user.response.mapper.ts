import {
  RequestUserUpdateDto,
  UserInfoDto,
  UserResponseDto,
} from 'common-nestjs';

// ** Dto, Enum, Entity Imports
import { RequestIsPortfolioDto } from 'common-nestjs';
import User from '../domain/user.entity';
import { plainToInstance } from 'class-transformer';

export class UserResponseMapper {
  public toUserResponseDto(user: User): UserInfoDto {
    const entity = {
      ...user,
      ...user.accountGoogle,
      ...user.accountLocal,
      profileImage: user.profileId?.profileImage ?? null,
    };
    return plainToInstance(UserInfoDto, entity, {
      excludeExtraneousValues: true,
    });
  }
}
