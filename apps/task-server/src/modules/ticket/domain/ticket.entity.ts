import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { BaseTimeEntity } from '../../../../../../packages/common/dist';
import Wbs from '@/src/modules/wbs/domain/wbs.entity';
import Issue from '@/src/modules/issue/domain/issue.entity';
import Content from '@/src/modules/content/domain/content.entity';

@Entity({ name: 'TB_TICKET' })
export default class Ticket extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'ticket_id',
    comment: 'ticket PK',
  })
  ticketId: number;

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
    length: 200,
    nullable: false,
    comment: '제목',
  })
  title: string;

  @Column({
    type: 'int',
    name: 'parent_id',
    comment: '부모 depth ticket_id',
  })
  parentId: number;

  @Column({
    type: 'int',
    nullable: false,
    comment: '정렬 순서(각 depth별)',
  })
  order: number;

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

  @ManyToOne(() => Wbs, (Wbs) => Wbs.tickets, { nullable: false })
  @JoinColumn({ name: 'wbs_id' })
  wbs: Relation<Wbs>;

  @OneToMany(() => Issue, (Issue) => Issue.ticket)
  issues: Issue[];

  @OneToOne(() => Content, (Content) => Content.ticket)
  content: Content;
}
