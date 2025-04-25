// ** Nest Imports
import { Module } from "@nestjs/common";

// ** Typeorm Imports
import { TypeOrmModule } from "@nestjs/typeorm";
import { TypeOrmExModule } from "common-nestjs";

// ** Custom Module Imports
import Project from "./domain/project.entity";
import ProjectRepository from "./repository/project.repository";
import ProjectService from "./service/project.service";
import ProjectController from "./controller/project.controller";
import CompetencyRepository from "./repository/competency.repository";
import Competency from "./domain/competency.entity";
import ProjectStack from "./domain/project-stack.entity";
import ProjectStackRepository from "./repository/project-stack.repository";

@Module({
  imports: [
    TypeOrmModule.forFeature([Project, Competency, ProjectStack]),
    TypeOrmExModule.forCustomRepository([ProjectRepository, CompetencyRepository, ProjectStackRepository]),
  ],
  exports: [ProjectService],
  controllers: [ProjectController],
  providers: [ProjectService],
})
export default class ProjectModule {}