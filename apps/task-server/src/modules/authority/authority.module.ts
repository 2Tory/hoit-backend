// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Authority from './domain/authority.entity';
import AuthorityRepository from './repository/authority.repository';
import AuthorityService from './service/authority.service';
import AuthorityController from './controller/authority.controller';
import { ClientProxyModule } from '../proxy/proxy.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Authority]),
    TypeOrmExModule.forCustomRepository([AuthorityRepository]),
    forwardRef(() => ClientProxyModule),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, AuthorityService],
  controllers: [AuthorityController],
  providers: [AuthorityService],
})
export default class AuthorityModule {}
