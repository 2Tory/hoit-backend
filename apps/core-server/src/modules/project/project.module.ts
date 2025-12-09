// ** Nest Imports
import { forwardRef, Module } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Project from './domain/project.entity';
import ProjectRepository from './repository/project.repository';
import CompetencyRepository from './repository/competency.repository';
import Competency from './domain/competency.entity';
import ProjectStack from './domain/project-stack.entity';
import ProjectStackRepository from './repository/project-stack.repository';
import Part from './domain/part.entity';
import ProjectMember from './domain/project-member.entity';
import ProjectTag from './domain/project-tag.entity';
import ProjectPartRepository from './repository/project-part.repository';
import ProjectMemberRepository from './repository/project-member.repository';
import ProjectTagRepository from './repository/project-tag.repository';
import ProjectService from './service/project.service';
import ProjectController from './controller/project.controller';
import EngineerModule from '../engineer/engineer.module';
import ProjectSearchKeyword from './domain/project.search.entity';
import projectSearchKeywordRepository from './repository/project.search.repository';
import StackModule from '../stack/stack.module';
import UserModule from '../user/user.module';
import ProjectStayTime from './domain/project.stay.time.entity';
import ProjectStayTimeRepository from './repository/project.stay.time.repository';
import PortfolioModule from '../portfolio/portfolio.module';

@Module({
  imports: [
    forwardRef(() => EngineerModule),
    forwardRef(() => StackModule),
    forwardRef(() => UserModule),
    forwardRef(() => PortfolioModule),
    TypeOrmModule.forFeature([
      Project,
      Competency,
      ProjectStack,
      Part,
      ProjectMember,
      ProjectTag,
      ProjectSearchKeyword,
      ProjectStayTime,
    ]),
    TypeOrmExModule.forCustomRepository([
      ProjectRepository,
      CompetencyRepository,
      ProjectStackRepository,
      ProjectPartRepository,
      ProjectMemberRepository,
      ProjectTagRepository,
      projectSearchKeywordRepository,
      ProjectStayTimeRepository,
    ]),
  ],
  exports: [ProjectService, TypeOrmExModule],
  controllers: [ProjectController],
  providers: [ProjectService],
})
export default class ProjectModule {}
