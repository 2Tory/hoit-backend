import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import Project from './project.entity';
import { BaseTimeEntity } from 'common-nestjs';

@Entity({ name: 'TB_COMPETENCY' })
export default class Competency extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'competency_id',
    comment: 'TB_COMPETENCY PK',
  })
  competencyId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    name: 'competency',
    comment: '필요역량',
  })
  competency: string;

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

  @ManyToOne(() => Project, (project) => project.competencies, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'project_id' })
  projectId: Relation<Project>;
}
