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
import {
  BaseTimeEntity,
  ContentPriorityEnum,
  ContentLevelEnum,
  ContentStatusEnum,
  ContentDelayEnum,
} from 'common-nestjs';
import Ticket from '../../ticket/domain/ticket.entity';
import Issue from '../../issue/domain/issue.entity';
import History from '../../history/domain/history.entity';
import Comment from '../../comment/domain/comment.entity';
import Mention from '../../mention/domain/mention.entity';
import Alarm from '../../alarm/domain/alarm.entity';
import AdminAlarm from '../../alarm/domain/admin.alarm.entity';

@Entity({ name: 'TB_CONTENT' })
export default class Content extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    unsigned: true,
    name: 'content_id',
    comment: 'content PK',
  })
  contentId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'project_uid',
    comment: '프로젝트 uid',
  })
  projectUid: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'creater_uid',
    comment: '생성자 uid',
  })
  createrUid: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'creater_name',
    comment: '생성자 이름',
  })
  createrName: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    name: 'worker_uid',
    comment: '작업자 uid',
  })
  workerUid: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    name: 'worker_name',
    comment: '작업자 이름',
  })
  workerName: string;

  @Column({
    type: 'varchar',
    length: 200,
    nullable: false,
    comment: '제목',
  })
  title: string;

  @Column({
    type: 'text',
    nullable: true,
    comment: '내용',
  })
  detail: string;

  @Column({
    type: 'datetime',
    nullable: true,
    comment: '시작일',
    name: 'start_date',
  })
  startDate: Date | null;

  @Column({
    type: 'datetime',
    nullable: true,
    comment: '종료일',
    name: 'end_date',
  })
  endDate: Date | null;

  @Column({
    type: 'enum',
    enum: ContentPriorityEnum,
    nullable: true,
    comment: '중요도',
  })
  priority: ContentPriorityEnum;

  @Column({
    type: 'enum',
    enum: ContentLevelEnum,
    nullable: true,
    comment: '난이도',
  })
  level: ContentLevelEnum;

  @Column({
    type: 'enum',
    enum: ContentStatusEnum,
    nullable: false,
    default: ContentStatusEnum.WAIT,
    comment: '상태',
  })
  status: ContentStatusEnum;

  @Column({
    type: 'enum',
    enum: ContentDelayEnum,
    name: 'delay_reason',
    nullable: true,
    comment: '지연 사유',
  })
  delayReason: ContentDelayEnum;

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

  @OneToOne(() => Ticket, (Ticket) => Ticket.content)
  @JoinColumn({ name: 'ticket_id' })
  ticket: Relation<Ticket>;

  @OneToOne(() => Issue, (Issue) => Issue.content)
  @JoinColumn({ name: 'issue_id' })
  issue: Relation<Issue>;

  @OneToMany(() => History, (History) => History.content)
  historys: Relation<History>[];

  @OneToMany(() => Comment, (Comment) => Comment.content)
  comments: Relation<Comment>[];

  @OneToMany(() => Mention, (Mention) => Mention.content)
  mentions: Relation<Mention>[];

  @OneToMany(() => Alarm, (Alarm) => Alarm.content)
  alarms: Relation<Alarm>[];

  @OneToMany(() => Alarm, (AdminAlarm) => AdminAlarm.content)
  adminAlarms: Relation<AdminAlarm>[];
}
