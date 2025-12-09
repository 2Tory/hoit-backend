import { BaseTimeEntity, SupportRole, SupportStatus } from 'common-nestjs';
import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import Project from '../../project/domain/project.entity';
import Part from '../../project/domain/part.entity';
import User from '../../user/domain/user.entity';

@Entity({ name: 'TB_ENGINEER_SUPPORT' })
export default class EngineerSupport extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'engineer_support_id',
    comment: 'TB_ENGINEER_SUPPORT PK',
  })
  engineerSupportId: number;

  @Column({
    type: 'enum',
    enum: SupportRole,
    default: SupportRole.SUPPORT,
    nullable: false,
    name: 'support',
    comment: '지원상태(지원자, 확정자)',
  })
  support: SupportRole;

  @Column({
    type: 'enum',
    enum: SupportStatus,
    default: SupportStatus.REQUEST,
    nullable: false,
    name: 'status',
    comment: '현재상태(요청, 거절, 승인)',
  })
  status: SupportStatus;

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

  @ManyToOne(() => Project, (project) => project.engineerSupports, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'project_id' })
  projectId: Relation<Project>;

  @ManyToOne(() => Part, (part) => part.engineerSupports, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'part_id' })
  partId: Relation<Part>;

  @ManyToOne(() => User, (user) => user.engineerSupports, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  userId: Relation<User>;
}
