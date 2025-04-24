import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import Project from "./project.entity";

@Entity({ name: 'TB_PROJECT_STACK' })
export default class ProjectStack extends BaseTimeEntity{
    
    @PrimaryGeneratedColumn({type: 'int', name: 'project_stack_id', comment: 'TB_PROJECT_STACK PK'})
    projectStackId: number;

    @Column({
        type: 'varchar',
        length: 100,
        nullable: false,
        name: 'stack',
        comment: '기술스택',
    })
    stack: string;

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

    @ManyToOne(() => Project, project => project.projectStackId, {
                onDelete: 'CASCADE',
                nullable: false,
          })
    @JoinColumn({ name: 'project_id' })
    projectId: Project
}