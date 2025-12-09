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
import { BaseTimeEntity } from 'common-nestjs';
import Content from '../../content/domain/content.entity';
import Mention from '../../mention/domain/mention.entity';
import Alarm from '../../alarm/domain/alarm.entity';
import AdminAlarm from '../../alarm/domain/admin.alarm.entity';

@Entity({ name: 'TB_COMMENT' })
export default class Comment extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    unsigned: true,
    name: 'comment_id',
    comment: 'comment PK',
  })
  commentId: number;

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
    type: 'text',
    nullable: false,
    comment: '댓글 내용',
  })
  detail: string;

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

  @ManyToOne(() => Content, (Content) => Content.comments, { nullable: false })
  @JoinColumn({ name: 'content_id' })
  content: Relation<Content>;

  @OneToMany(() => Mention, (Mention) => Mention.comment)
  mentions: Relation<Mention>[];

  @OneToMany(() => Alarm, (Alarm) => Alarm.comment)
  alarms: Relation<Alarm>[];

  @OneToMany(() => Alarm, (AdminAlarm) => AdminAlarm.comment)
  adminAlarms: Relation<AdminAlarm>[];
}
