// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import WbsController from './controller/wbs.controller';
import WbsService from './service/wbs.service';
import WbsRepository from './repository/wbs.repository';
import Wbs from './domain/wbs.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Wbs]),
    TypeOrmExModule.forCustomRepository([WbsRepository]),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, WbsService],
  controllers: [WbsController],
  providers: [WbsService],
})
export default class WbsModule {}
