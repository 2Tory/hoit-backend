import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import Tag from "./tag.entity";
import Project from "../../project/domain/project.entity";

@Entity({ name : 'TB_PROJECT_TAG'})
export default class ProjectTag extends BaseTimeEntity {
    
    @PrimaryGeneratedColumn({type: 'int', name: 'project_tag_id', comment: 'TB_PROJECT_TAG PK'})
    projectTagId: number;

    @ManyToOne(() => Tag, tag => tag.projectTagId, {
        onDelete: 'CASCADE',
        nullable: false,
    })
    @JoinColumn({ name: 'tag_id' })
    tagId: Tag

    @ManyToOne(() => Project, project => project.projectTagId, {
        onDelete: 'CASCADE',
        nullable: false,
    })
    @JoinColumn({ name: 'project_id' })
    projectId: Project

    @DeleteDateColumn({ name: 'deleted_date', nullable: true })
    deletedDate: Date;
        
    @Column({
        type: 'tinyint',
        default: 0,
        name: 'is_deleted',
        nullable: false,
        comment: '삭제 여부',
    })
    isDeleted: boolean;
}