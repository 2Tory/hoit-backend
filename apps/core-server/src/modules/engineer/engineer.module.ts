// ** Nest Imports
import { forwardRef, Module } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import EngineerService from './service/engineer.service';
import EngineerController from './controller/engineer.controller';
import EngineerProposal from './domain/engineer-proposal.entity';
import EngineerSupport from './domain/engineer-support.entity';
import EngineerProposalRepository from './repository/engineer-proposal.repository';
import EngineerSupportRepository from './repository/engineer-support.repository';
import ProjectModule from '../project/project.module';
import UserModule from '../user/user.module';

@Module({
  imports: [
    forwardRef(() => ProjectModule),
    forwardRef(() => UserModule),
    TypeOrmModule.forFeature([EngineerProposal, EngineerSupport]),
    TypeOrmExModule.forCustomRepository([
      EngineerProposalRepository,
      EngineerSupportRepository,
    ]),
  ],
  exports: [EngineerService, TypeOrmExModule],
  controllers: [EngineerController],
  providers: [EngineerService],
})
export default class EngineerModule {}
