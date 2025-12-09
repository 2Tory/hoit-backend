import { BaseTimeEntity } from 'common-nestjs';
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
import Stack from '../../stack/domain/stack.entity';

@Entity({ name: 'TB_PROJECT_STACK' })
export default class ProjectStack extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'project_stack_id',
    comment: 'TB_PROJECT_STACK PK',
  })
  projectStackId: number;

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

  @ManyToOne(() => Project, (project) => project.projectStacks, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'project_id' })
  projectId: Relation<Project>;

  @ManyToOne(() => Stack, (stack) => stack.projectStacks, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'stack_id' })
  stackId: Relation<Stack>;
}
