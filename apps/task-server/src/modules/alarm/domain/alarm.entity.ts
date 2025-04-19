import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BaseTimeEntity } from '../../../../../../packages/common/dist';
import AlarmType from '@/global/enum/alarm.type.enum';
import Content from '@/src/modules/content/domain/content.entity';
import Comment from '@/src/modules/comment/domain/comment.entity';

@Entity({ name: 'TB_ALARM' })
export default class Alarm extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'alarm_id',
    comment: 'alarm PK',
  })
  alarmId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'member_uid',
    comment: 'member uid',
  })
  memberUid: string;

  @Column({
    type: 'enum',
    enum: AlarmType,
    nullable: false,
    comment: '알림 타입',
  })
  type: AlarmType;

  @Column({
    type: 'text',
    nullable: false,
    comment: '알림 내용',
  })
  detail: string;

  @Column({
    type: 'tinyint',
    length: 1,
    default: 0,
    name: 'is_checked',
    nullable: false,
    comment: '확인 여부',
  })
  isChecked: boolean;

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
    name: 'deleted_date',
    comment: '삭제 시간',
  })
  deletedDate: Date;

  @ManyToOne(() => Content, (Content) => Content.alarms)
  @JoinColumn({ name: 'content_id' })
  content: Content;

  @ManyToOne(() => Comment, (Comment) => Comment.alarms)
  @JoinColumn({ name: 'comment_id' })
  comment: Comment;
}
