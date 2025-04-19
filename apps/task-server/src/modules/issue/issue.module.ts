// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Issue from '@/src/modules/issue/domain/issue.entity';
import IssueRepository from '@/src/modules/issue/repository/issue.repository';
import IssueService from '@/src/modules/issue/service/issue.service';
import IssueController from '@/src/modules/issue/controller/issue.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Issue]),
    TypeOrmExModule.forCustomRepository([IssueRepository]),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, IssueService],
  controllers: [IssueController],
  providers: [IssueService],
})
export default class IssueModule {}
