import { BaseTimeEntity } from 'common-nestjs';
import {
  Column,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import ProjectStack from './project-stack.entity';

@Entity({ name: 'TB_STACK' })
@Unique(['stack'])
export default class Stack extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'stack_id',
    comment: 'TB_STACK PK',
  })
  stackId: number;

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

  @OneToMany(() => ProjectStack, (projectStack) => projectStack.stackId)
  projectStacks: ProjectStack[];
}
