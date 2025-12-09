// ** Nest Imports
import { forwardRef, Module } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import InteractionService from './service/interaction.service';
import InteractionController from './controller/interaction.controller';
import Block from './domain/block.entity';
import Like from './domain/like.entity';
import Report from './domain/report.entity';
import Share from './domain/share.entity';
import BlockRepository from './repository/block.repository';
import LikeRepository from './repository/like.repository';
import ReportRepository from './repository/report.repository';
import ShareRepository from './repository/share.repository';
import ProjectModule from '../project/project.module';
import ProfileModule from '../profile/profile.module';

@Module({
  imports: [
    forwardRef(() => ProjectModule),
    forwardRef(() => ProfileModule),
    TypeOrmModule.forFeature([Block, Like, Report, Share]),
    TypeOrmExModule.forCustomRepository([
      BlockRepository,
      LikeRepository,
      ReportRepository,
      ShareRepository,
    ]),
  ],
  exports: [InteractionService, TypeOrmExModule],
  controllers: [InteractionController],
  providers: [InteractionService],
})
export default class InteractionModule {}
