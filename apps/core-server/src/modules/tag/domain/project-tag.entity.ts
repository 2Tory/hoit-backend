import { BaseTimeEntity } from "common-nestjs";
import { Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name : 'TB_PROJECT_TAG'})
export default class ProjectTag extends BaseTimeEntity {
    
    @PrimaryGeneratedColumn({type: 'int', name: 'project_tag_id', comment: 'TB_PROJECT_TAG PK'})
    projectTagId: number;

    tagId

    projectId

    deletedDate

    isDeleted
}