import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { BaseTimeEntity } from 'common-nestjs';
import Wbs from '../../wbs/domain/wbs.entity';
import Issue from '../../issue/domain/issue.entity';
import Content from '../../content/domain/content.entity';

@Entity({ name: 'TB_TICKET' })
export default class Ticket extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    unsigned: true,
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
    type: 'varchar',
    length: 200,
    nullable: true,
    name: 'part',
    comment: 'part',
    collation: 'utf8mb4_bin', // 대소문자 구분
  })
  part: string;

  @Column({
    type: 'varchar',
    length: 200,
    nullable: true,
    name: 'division',
    comment: 'division',
    collation: 'utf8mb4_bin', // 대소문자 구분
  })
  division: string;

  @Column({
    type: 'int',
    nullable: false,
    comment: '정렬 순서(각 depth별)',
  })
  order: number;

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

  @ManyToOne(() => Wbs, (Wbs) => Wbs.tickets, { nullable: false })
  @JoinColumn({ name: 'wbs_id' })
  wbs: Relation<Wbs>;

  @OneToMany(() => Issue, (Issue) => Issue.ticket)
  issues: Relation<Issue>[];

  @OneToOne(() => Content, (Content) => Content.ticket)
  content: Relation<Content>;
}
