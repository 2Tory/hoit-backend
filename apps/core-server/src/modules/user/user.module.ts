// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import UserController from './controller/user.controller';
import UserService from './service/user.service';
import UserRepository from './repository/user.repository';
import User from './domain/user.entity';
import AccountGoogle from './domain/account-google.entity';
import AccountLocal from './domain/account-local.entity';
import AccountLocalRepository from './repository/account-local.repository';
import AccountGoogleRepository from './repository/account-google.repository';
import { MailModule } from '../mail/mail.module';
import SystemModule from '../system/system.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, AccountLocal, AccountGoogle]),
    TypeOrmExModule.forCustomRepository([
      UserRepository,
      AccountLocalRepository,
      AccountGoogleRepository,
    ]),
    MailModule,
    SystemModule,
  ],
  exports: [UserService],
  controllers: [UserController],
  providers: [UserService],
})
export default class UserModule {}
