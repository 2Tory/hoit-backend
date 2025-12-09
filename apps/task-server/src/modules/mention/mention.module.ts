// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Mention from './domain/mention.entity';
import MentionRepository from './repository/mention.repository';
import MentionService from './service/mention.service';
import MentionController from './controller/mention.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Mention]),
    TypeOrmExModule.forCustomRepository([MentionRepository]),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, MentionService],
  controllers: [MentionController],
  providers: [MentionService],
})
export default class MentionModule {}
