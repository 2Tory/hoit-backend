// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from '@hoit/common/repository/typeorm-ex.module';

// ** Custom Module Imports
import UserController from './controller/user.controller';
import UserService from './service/user.service';
import UserRepository from './repository/user.repository';
import User from './domain/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    TypeOrmExModule.forCustomRepository([UserRepository]),
  ],
  exports: [UserService],
  controllers: [UserController],
  providers: [UserService],
})
export default class UserModule {}
