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
import User from '../../user/domain/user.entity';

@Entity({ name: 'TB_PROFILE_STAY_TIME' })
export default class ProfileStayTime extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    unsigned: true,
    name: 'profile_stay_time_id',
    comment: '프로필 체류시간 PK',
  })
  profileStayTimeId: number;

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
    name: 'swiped_video_to_simple',
    comment: '스와이프 여부 (영상에서 일반 조회로 넘어갔는지)',
  })
  swipedVideoToSimple: boolean;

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

  @ManyToOne(() => Profile, (profile) => profile.profileId, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'profile_id', referencedColumnName: 'profileId' })
  profile: Relation<Profile>;

  @ManyToOne(() => User, (user) => user.userId, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id', referencedColumnName: 'userId' })
  user: Relation<User>;
}
