// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsString } from 'class-validator';
import User from '../../user/domain/user.entity';
import UserStatusEnum from '../../user/enum/user-status.enum';

export default class RequestUserSaveDto {
  @ApiProperty({ example: 'admin' })
  @IsString()
  email: string;

  @ApiProperty({ example: '1234' })
  @IsString()
  password: string;

  public toUser(password: string, passwordSalt: string): User {
    const user = new User();
    user.email = this.email;
    user.password = password;
    user.passwordSalts = passwordSalt;
    user.status = UserStatusEnum.ACTIVE;

    return user;
  }
}
