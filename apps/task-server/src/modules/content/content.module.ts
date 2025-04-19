// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Content from '@/src/modules/content/domain/content.entity';
import ContentRepository from '@/src/modules/content/repository/content.repository';
import ContentService from '@/src/modules/content/service/content.service';
import ContentController from '@/src/modules/content/controller/content.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Content]),
    TypeOrmExModule.forCustomRepository([ContentRepository]),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, ContentService],
  controllers: [ContentController],
  providers: [ContentService],
})
export default class ContentModule {}
