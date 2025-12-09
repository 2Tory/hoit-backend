// ** Nest Imports
import { forwardRef, Module } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import EngineerModule from '../engineer/engineer.module';
import StackRepository from './repository/stack.repository';
import Stack from './domain/stack.entity';
import StackService from './service/stack.service';
import StackController from './controller/stack.controller';

@Module({
  imports: [
    forwardRef(() => EngineerModule),
    TypeOrmModule.forFeature([Stack]),
    TypeOrmExModule.forCustomRepository([StackRepository]),
  ],
  exports: [StackService],
  controllers: [StackController],
  providers: [StackService],
})
export default class StackModule {}
