import { BaseTimeEntity } from 'common-nestjs';
import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { ProfileStatus } from '../enum/profile.status.enum';
import User from '../../user/domain/user.entity';
import ProfileStack from './profile-stack.entity';
import Awards from './awards.entity';
import Certificate from './certificate.entity';
import ProfileUrl from './profile-url.entity';
import ProfilePosition from './profile-position.entity';
import Career from './career.entity';
import ActivityHistory from './activity-history.entity';
import Interested from './interested.entity';

@Entity({ name: 'TB_PROFILE' })
export default class Profile extends BaseTimeEntity {
  constructor(partial?: Partial<Profile>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'profile_id',
    comment: 'TB_PROFILE PK',
  })
  profileId: number;

  @Column({
    type: 'boolean',
    nullable: false,
    default: true,
    name: 'is_profile',
    comment: '프로필 공개 여부',
  })
  isProfile: boolean;

  @Column({
    type: 'boolean',
    nullable: false,
    default: false,
    name: 'badge',
    comment: '경력뱃지 유무',
  })
  badge: boolean;

  @Column({
    type: 'varchar',
    length: 60,
    nullable: false,
    name: 'profile_title',
    comment: '프로필 제목',
  })
  profileTitle: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    name: 'profile_image',
    comment: '프로필 이미지',
  })
  profileImage: string;

  @Column({
    type: 'set',
    enum: ProfileStatus,
    nullable: false,
    name: 'status',
    comment: '신분(학생, 프리랜서, 직장인, 무직)',
  })
  status: ProfileStatus[];

  @Column({
    type: 'varchar',
    length: 200,
    nullable: false,
    name: 'detail',
    comment: '자기소개',
  })
  detail: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    name: 'video',
    comment: '영상 프로필',
  })
  video: string;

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

  @OneToOne(() => User, (user) => user.profileId, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  userId: Relation<User>;

  @OneToMany(() => ProfileStack, (profileStack) => profileStack.profileId)
  profileStacks: Relation<ProfileStack>[];

  @OneToMany(() => Awards, (awards) => awards.profileId)
  awards: Relation<Awards>[];

  @OneToMany(() => Certificate, (certificate) => certificate.profileId)
  certificates: Relation<Certificate>[];

  @OneToMany(() => ProfileUrl, (profileUrl) => profileUrl.profileId)
  profileUrls: Relation<ProfileUrl>[];

  @OneToMany(
    () => ProfilePosition,
    (profilePosition) => profilePosition.profileId,
  )
  profilePositions: Relation<ProfilePosition>[];

  @OneToMany(() => Career, (career) => career.profile)
  careers: Relation<Career>[];

  @OneToMany(
    () => ActivityHistory,
    (activityHistory) => activityHistory.profile,
  )
  activityHistories: Relation<ActivityHistory>[];

  @OneToMany(() => Interested, (interested) => interested.profileId)
  interested: Relation<Interested>[];
}
