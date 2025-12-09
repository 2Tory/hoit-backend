// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Issue from './domain/issue.entity';
import IssueRepository from './repository/issue.repository';
import IssueService from './service/issue.service';
import IssueController from './controller/issue.controller';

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
