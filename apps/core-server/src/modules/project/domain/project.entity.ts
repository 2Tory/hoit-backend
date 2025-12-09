import {
  BaseTimeEntity,
  ProjectEducation,
  ProjectForm,
  ProjectPeriod,
  ProjectPersonalHistory,
  ProjectStatus,
} from 'common-nestjs';
import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import User from '../../user/domain/user.entity';
import Competency from './competency.entity';
import ProjectStack from './project-stack.entity';
import Part from './part.entity';
import ProjectMember from './project-member.entity';
import EngineerSupport from '../../engineer/domain/engineer-support.entity';
import EngineerProposal from '../../engineer/domain/engineer-proposal.entity';
import ChatRoom from '../../chat/domain/chat-room.entity';
import ProjectTag from './project-tag.entity';
import ProfileSearchKeyword from '../../profile/domain/profile.search.entity';

@Entity({ name: 'TB_PROJECT' })
export default class Project extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'project_id',
    comment: 'TB_PROJECT PK',
  })
  projectId: number;

  @Column({
    type: 'uuid',
    nullable: false,
    name: 'project_uid',
    comment: '프로젝트 uid',
  })
  projectUid: string;

  @Column({
    type: 'varchar',
    length: 30,
    nullable: false,
    name: 'title',
    comment: '프로젝트 제목',
  })
  title: string;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: false,
    name: 'detail',
    comment: '프로젝트 소개',
  })
  detail: string;

  @Column({
    type: 'enum',
    enum: ProjectForm,
    nullable: true,
    name: 'form',
    comment: '모집형태(신규, 추가)',
  })
  form: ProjectForm;

  @Column({
    type: 'datetime',
    name: 'recruitment_period',
    nullable: true,
    comment: '모집 기간',
  })
  recruitmentPeriod: Date;

  @Column({
    type: 'enum',
    enum: ProjectPeriod,
    nullable: true,
    name: 'progress_period',
    comment: '프로젝트 진행 기간(1개월 미만, 3년 이상, 5년 이상, 10년 이상)',
  })
  progressPeriod: ProjectPeriod;

  @Column({
    type: 'enum',
    enum: ProjectEducation,
    nullable: true,
    name: 'education',
    comment: '희망 팀원 학력 (무관, 1년 이상, 3년 이상, 5년 이상, 10년 이상)',
  })
  education: ProjectEducation;

  @Column({
    type: 'enum',
    enum: ProjectPersonalHistory,
    nullable: true,
    name: 'personal_history',
    comment: '희망 팀원 경력 (무관, 고졸 이상, 초대졸 이상, 대졸 이상)',
  })
  personalHistory: ProjectPersonalHistory;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    name: 'location',
    comment: '희망장소',
  })
  location: string;

  @Column({
    type: 'datetime',
    name: 'start_date',
    nullable: true,
    comment: '시작일',
  })
  startDate?: Date;

  @Column({
    type: 'datetime',
    name: 'end_date',
    nullable: true,
    comment: '종료일',
  })
  endDate?: Date;

  @Column({
    type: 'enum',
    enum: ProjectStatus,
    nullable: true,
    name: 'status',
    comment: '프로젝트 상태 temp = 임시저장',
  })
  status?: ProjectStatus;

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

  @ManyToOne(() => User, (user) => user.projectId, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  userId: Relation<User>;

  @OneToMany(() => Competency, (competency) => competency.projectId)
  competencies: Relation<Competency>[];

  @OneToMany(() => ProjectStack, (projectStack) => projectStack.projectId)
  projectStacks: Relation<ProjectStack>[];

  @OneToMany(() => ProjectTag, (projectTag) => projectTag.projectId)
  projectTags: Relation<ProjectTag>[];

  @OneToMany(() => Part, (part) => part.projectId)
  parts: Relation<Part>[];

  @OneToMany(() => ProjectMember, (projectMember) => projectMember.projectId)
  projectMembers: Relation<ProjectMember>[];

  @OneToMany(
    () => EngineerSupport,
    (engineerSupport) => engineerSupport.projectId,
  )
  engineerSupports: Relation<EngineerSupport>[];

  @OneToMany(
    () => EngineerProposal,
    (engineerProposal) => engineerProposal.projectId,
  )
  engineerProposals: Relation<EngineerProposal>[];

  @OneToMany(() => ChatRoom, (chatRoom) => chatRoom.projectId)
  chatRooms: Relation<ChatRoom>[];

}
