import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BaseTimeEntity } from '../../../../../../packages/common/dist';
import AlarmTypeEnum from '../../../../../../packages/common-nestjs/libs/enum/alarm.type.enum';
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
    enum: AlarmTypeEnum,
    nullable: false,
    comment: '알림 타입',
  })
  type: AlarmTypeEnum;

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

  @ManyToOne(() => Content, (Content) => Content.alarms)
  @JoinColumn({ name: 'content_id' })
  content: Content;

  @ManyToOne(() => Comment, (Comment) => Comment.alarms)
  @JoinColumn({ name: 'comment_id' })
  comment: Comment;
}
