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
import User from '../../user/domain/user.entity';

@Entity({ name: 'TB_PROJECT_STAY_TIME' })
export default class ProjectStayTime extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    unsigned: true,
    name: 'project_stay_time_id',
    comment: '프로젝트 체류시간 PK',
  })
  projectStayTimeId: number;

  @Column({
    type: 'uuid',
    nullable: false,
    name: 'project_uid',
    comment: '프로젝트 uid',
  })
  projectUid: string;

  @Column({
    type: 'bigint',
    nullable: false,
    name: 'stay_time',
    comment: '체류시간 (밀리초)',
  })
  stayTime: number;

  @Column({
    type: 'tinyint',
    default: 0,
    nullable: false,
    name: 'swiped_simple_to_detail',
    comment: '스와이프 여부 (일반 조회에서 상세 조회로 넘어갔는지)',
  })
  swipedSimpleToDetail: boolean;

  @Column({
    type: 'tinyint',
    default: 0,
    name: 'is_deleted',
    nullable: false,
    comment: '삭제 여부',
  })
  isDeleted: boolean;

  @DeleteDateColumn({ name: 'deleted_date', nullable: true })
  deletedDate: Date;

  @ManyToOne(() => Project, (project) => project.projectUid, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'project_id', referencedColumnName: 'projectId' })
  project: Relation<Project>;

  @ManyToOne(() => User, (user) => user.userId, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id', referencedColumnName: 'userId' })
  user: Relation<User>;
}
