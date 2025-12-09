import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { BaseTimeEntity } from 'common-nestjs';
import Ticket from '../../ticket/domain/ticket.entity';
import Content from '../../content/domain/content.entity';

@Entity({ name: 'TB_ISSUE' })
export default class Issue extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    unsigned: true,
    name: 'issue_id',
    comment: 'issue PK',
  })
  issueId: number;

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
    type: 'tinyint',
    default: 0,
    name: 'is_deleted',
    nullable: false,
    comment: '삭제 여부',
  })
  isDeleted: boolean;

  @DeleteDateColumn({ name: 'deleted_date', nullable: true })
  deletedDate: Date;

  @ManyToOne(() => Ticket, (Ticket) => Ticket.issues, { nullable: false })
  @JoinColumn({ name: 'ticket_id' })
  ticket: Relation<Ticket>;

  @OneToOne(() => Content, (Content) => Content.issue)
  content: Relation<Content>;
}
