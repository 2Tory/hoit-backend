// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Template from '@/src/modules/template/domain/template.entity';
import TemplateRepository from '@/src/modules/template/repository/template.repository';
import TemplateService from '@/src/modules/template/service/template.service';
import TicketController from '@/src/modules/ticket/controller/ticket.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Template]),
    TypeOrmExModule.forCustomRepository([TemplateRepository]),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, TemplateService],
  controllers: [TicketController],
  providers: [TemplateService],
})
export default class TemplateModule {}
