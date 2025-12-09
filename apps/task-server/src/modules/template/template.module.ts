// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Template from './domain/template.entity';
import TemplateRepository from './repository/template.repository';
import TemplateService from './service/template.service';
import TemplateController from './controller/template.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Template]),
    TypeOrmExModule.forCustomRepository([TemplateRepository]),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, TemplateService],
  controllers: [TemplateController],
  providers: [TemplateService],
})
export default class TemplateModule {}
