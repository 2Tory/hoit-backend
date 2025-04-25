// ** Nest Imports
import { Module } from "@nestjs/common";

// ** Typeorm Imports
import { TypeOrmModule } from "@nestjs/typeorm";
import { TypeOrmExModule } from "common-nestjs";

// ** Custom Module Imports
import Tag from "./domain/tag.entity";
import ProjectTag from "./domain/project-tag.entity";
import TagService from "./service/tag.service";
import TagController from "./controller/tag.controller";
import TagRepository from "./repository/tag.repository";
import ProjectTagRepository from "./repository/project-tag.repository";

@Module({
  imports: [
    TypeOrmModule.forFeature([ProjectTag, Tag]),
    TypeOrmExModule.forCustomRepository([TagRepository, ProjectTagRepository]),
  ],
  exports: [TagService],
  controllers: [TagController],
  providers: [TagService],
})
export default class TagModule {}