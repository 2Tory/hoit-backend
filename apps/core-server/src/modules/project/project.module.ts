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

@Module({
  imports: [
    TypeOrmModule.forFeature([Project]),
    TypeOrmExModule.forCustomRepository([ProjectRepository]),
  ],
  exports: [ProjectService],
  controllers: [ProjectController],
  providers: [ProjectService],
})
export default class ProjectModule {}