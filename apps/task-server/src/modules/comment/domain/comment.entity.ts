import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BaseTimeEntity } from '../../../../../../packages/common/dist';
import Content from '@/src/modules/content/domain/content.entity';
import Mention from '@/src/modules/mention/domain/mention.entity';
import Alarm from '@/src/modules/alarm/domain/alarm.entity';

@Entity({ name: 'TB_COMMENT' })
export default class Comment extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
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

  @ManyToOne(() => Content, (Content) => Content.comments, { nullable: false })
  @JoinColumn({ name: 'content_id' })
  content: Content;

  @OneToMany(() => Mention, (Mention) => Mention.comment)
  mentions: Mention[];

  @OneToMany(() => Alarm, (Alarm) => Alarm.comment)
  alarms: Alarm[];
}
