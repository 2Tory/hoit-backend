import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import Project from "./project.entity";

@Entity({ name: 'TB_PART' })
export default class Part extends BaseTimeEntity {
    
    @PrimaryGeneratedColumn({type: 'int', name: 'part_id', comment: 'TB_PART PK'})
    partId: number;

    @Column({
        type: 'varchar',
        length: 25,
        nullable: false,
        name: 'part',
        comment: '분야',
    })
    part: string;

    @Column({
        type: 'int',
        nullable: false,
        name: 'personnel',
        comment: '인원',
    })
    personnel: number;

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

    @ManyToOne(() => Project, project => project.parts, {
            onDelete: 'CASCADE',
            nullable: false,
      })
    @JoinColumn({ name: 'project_id' })
    projectId: Project;
}