// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Content from './domain/content.entity';
import ContentRepository from './repository/content.repository';
import ContentService from './service/content.service';
import ContentController from './controller/content.controller';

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
