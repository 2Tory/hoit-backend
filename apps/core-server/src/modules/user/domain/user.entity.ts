import {
  Column,
  DeleteDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { BaseTimeEntity, GenderType } from 'common-nestjs';
import Project from '../../project/domain/project.entity';
import Profile from '../../profile/domain/profile.entity';
import Portfolio from '../../portfolio/domain/portfolio.entity';
import ProjectMember from '../../project/domain/project-member.entity';
import EngineerProposal from '../../engineer/domain/engineer-proposal.entity';
import EngineerSupport from '../../engineer/domain/engineer-support.entity';
import ChatRoomMember from '../../chat/domain/chat-room.member.entity';
import ChatMessage from '../../chat/domain/chat-message.entity';
import Notification from '../../system/domain/system.notification.entity';
import Setting from '../../system/domain/system.setting.entity';
import Share from '../../interaction/domain/share.entity';
import Like from '../../interaction/domain/like.entity';
import Block from '../../interaction/domain/block.entity';
import Report from '../../interaction/domain/report.entity';
import AccountLocal from './account-local.entity';
import AccountGoogle from './account-google.entity';
import ProjectSearchKeyword from '../../project/domain/project.search.entity';

@Entity({ name: 'TB_USER' })
export default class User extends BaseTimeEntity {
  constructor(partial?: Partial<User>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({ type: 'int', name: 'user_id' })
  userId: number;

  @Column({
    type: 'uuid',
    nullable: false,
    name: 'user_uid',
    comment: '유저 식별자',
  })
  userUid: string;

  @Column({
    type: 'boolean',
    nullable: false,
    name: 'remember_me',
    comment: '자동 로그인 여부',
  })
  rememberMe: boolean;

  @Column({
    type: 'boolean',
    nullable: false,
    name: 'conditions',
    comment: '서비스 약관 동의 여부',
  })
  conditions: boolean;

  @Column({
    type: 'boolean',
    nullable: false,
    name: 'course',
    comment: '개인정보 처리방침 동의 여부',
  })
  course: boolean;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'name',
    comment: '이름',
  })
  name: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'phone_number',
    comment: '전화번호',
  })
  phoneNumber: string;

  @Column({
    type: 'date',
    nullable: false,
    name: 'birth',
    comment: '생년월일',
  })
  birth: Date;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    name: 'profile_image',
    comment: '프로필 이미지',
  })
  profileImage?: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: false,
    name: 'country',
    comment: '국가',
  })
  country: string;

  @Column({
    type: 'enum',
    enum: GenderType,
    nullable: false,
    name: 'gender',
    comment: '성별 (MALE, FEMALE)',
  })
  gender: GenderType;

  @Column({
    type: 'boolean',
    nullable: false,
    default: true,
    name: 'is_portfolio',
    comment: '포트폴리오 공개 여부 설정',
  })
  isPortfolio: boolean;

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

  @OneToOne(() => AccountLocal, (accountLocal) => accountLocal.userId)
  accountLocal?: Relation<AccountLocal>;

  @OneToOne(() => AccountGoogle, (accountGoogle) => accountGoogle.userId)
  accountGoogle?: Relation<AccountGoogle>;

  @OneToMany(() => Project, (project) => project.userId)
  projectId: Relation<Project>[];

  @OneToMany(() => Portfolio, (portfolio) => portfolio.userId)
  portfolioId: Relation<Portfolio>[];

  @OneToMany(() => ProjectMember, (projectMember) => projectMember.userId)
  projectMembers: Relation<ProjectMember>[];

  @OneToOne(() => Profile, (profile) => profile.userId)
  profileId: Relation<Profile>;

  @OneToMany(() => EngineerSupport, (engineerSupport) => engineerSupport.userId)
  engineerSupports: Relation<EngineerSupport>[];

  @OneToMany(
    () => EngineerProposal,
    (engineerProposal) => engineerProposal.userId,
  )
  engineerProposals: Relation<EngineerProposal>[];

  @OneToMany(() => ChatRoomMember, (chatRoomMember) => chatRoomMember.userId)
  chatRoomMembers: Relation<ChatRoomMember>[];

  @OneToMany(() => ChatMessage, (chatMessage) => chatMessage.userId)
  chatMessages: Relation<ChatMessage>[];

  @OneToMany(() => Notification, (notification) => notification.userId)
  notifications: Relation<Notification>[];

  @OneToOne(() => Setting, (setting) => setting.userId)
  setting: Relation<Setting>;

  @OneToMany(() => Like, (like) => like.userId)
  likes: Relation<Like>[];

  @OneToMany(() => Share, (share) => share.userId)
  shares: Relation<Share>[];

  @OneToMany(() => Report, (report) => report.userId)
  reports: Relation<Report>[];

  @OneToMany(() => Block, (block) => block.userId)
  blocks: Relation<Block>[];

  @OneToMany(
    () => ProjectSearchKeyword,
    (projectSearchKeyword) => projectSearchKeyword.userId,
  )
  keywords: Relation<ProjectSearchKeyword>[];
}
