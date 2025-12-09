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
import Profile from './profile.entity';

@Entity({ name: 'TB_ACTIBITY_HISTORY' })
export default class ActivityHistory extends BaseTimeEntity {
  constructor(partial?: Partial<ActivityHistory>) {
    super();
    Object.assign(this, partial);
  }
  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'activity_history_id',
    comment: 'TB_ACTIBITY_HISTORY PK',
  })
  activityHistoryId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'activity_name',
    comment: '활동명',
  })
  activityName: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: false,
    name: 'activity_detail',
    comment: '활동 내용',
  })
  activityDetail: string;

  @Column({
    type: 'varchar',
    length: 7,
    nullable: false,
    name: 'start_activity_period',
    comment: '활동 시작 기간',
  })
  startActivityPeriod: string;

  @Column({
    type: 'varchar',
    length: 7,
    nullable: false,
    name: 'end_activity_period',
    comment: '활동 종료 기간',
  })
  endActivityPeriod: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'related_organizations',
    comment: '관련 기관',
  })
  relatedOrganizations: string;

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

  @ManyToOne(() => Profile, (profile) => profile.activityHistories, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'profile_id' })
  profile: Relation<Profile>;
}
