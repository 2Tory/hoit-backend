// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Mention from '@/src/modules/mention/domain/mention.entity';
import MentionRepository from '@/src/modules/mention/repository/mention.repository';
import MentionService from '@/src/modules/mention/service/mention.service';
import MentionController from '@/src/modules/mention/controller/mention.controller';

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
