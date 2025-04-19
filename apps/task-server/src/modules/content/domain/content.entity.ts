import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { BaseTimeEntity } from '../../../../../../packages/common/dist';
import ContentPriority from '@/global/enum/content.priority.enum';
import ContentStatus from '@/global/enum/content.status.enum';
import ContentLevel from '@/global/enum/content.level.enum';
import Ticket from '@/src/modules/ticket/domain/ticket.entity';
import Issue from '@/src/modules/issue/domain/issue.entity';
import History from '@/src/modules/history/domain/history.entity';
import Comment from '@/src/modules/comment/domain/comment.entity';
import Mention from '@/src/modules/mention/domain/mention.entity';
import Alarm from '@/src/modules/alarm/domain/alarm.entity';

@Entity({ name: 'TB_CONTENT' })
export default class Content extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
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
    name: 'worker_uid',
    comment: '작업자 uid',
  })
  workerUid: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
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
    nullable: false,
    comment: '내용',
  })
  detail: string;

  @Column({
    type: 'enum',
    enum: ContentPriority,
    comment: '중요도',
  })
  priority: ContentPriority;

  @Column({
    type: 'enum',
    enum: ContentLevel,
    comment: '난이도',
  })
  level: ContentLevel;

  @Column({
    type: 'enum',
    enum: ContentStatus,
    nullable: false,
    default: ContentStatus.ready,
    comment: '상태',
  })
  status: ContentPriority;

  @Column({
    type: 'tinyint',
    length: 1,
    default: 0,
    name: 'is_deleted',
    nullable: false,
    comment: '삭제 여부',
  })
  isDeleted: boolean;

  @Column({
    type: 'datetime',
    default: Date.now(),
    nullable: false,
    name: 'created_date',
    comment: '생성 시간',
  })
  createdDate: Date;

  @Column({
    type: 'datetime',
    default: Date.now(),
    nullable: false,
    name: 'modified_date',
    comment: '수정 시간',
  })
  modifiedDate: Date;

  @Column({
    type: 'datetime',
    name: 'deleted_date',
    comment: '삭제 시간',
  })
  deletedDate: Date;

  @OneToOne(() => Ticket, (Ticket) => Ticket.content)
  @JoinColumn({ name: 'ticket_id' })
  ticket: Relation<Ticket>;

  @OneToOne(() => Issue, (Issue) => Issue.content)
  @JoinColumn({ name: 'issue_id' })
  issue: Relation<Issue>;

  @OneToMany(() => History, (History) => History.content)
  historys: History[];

  @OneToMany(() => Comment, (Comment) => Comment.content)
  comments: Comment[];

  @OneToMany(() => Mention, (Mention) => Mention.content)
  mentions: Mention[];

  @OneToMany(() => Alarm, (Alarm) => Alarm.content)
  alarms: Alarm[];
}
