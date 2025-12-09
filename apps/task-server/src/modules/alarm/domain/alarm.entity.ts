import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { BaseTimeEntity } from 'common-nestjs';
import { AlarmTypeEnum } from 'common-nestjs';
import Content from '../../content/domain/content.entity';
import Comment from '../../comment/domain/comment.entity';

@Entity({ name: 'TB_ALARM' })
export default class Alarm extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    unsigned: true,
    name: 'alarm_id',
    comment: 'alarm PK',
  })
  alarmId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'project_uid',
    comment: 'project uid',
  })
  projectUid: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'member_uid',
    comment: 'member uid',
  })
  memberUid: string;

  @Column({
    type: 'bigint',
    nullable: true,
    name: 'target_id',
    comment: '알림 대상 ID (예: 콘텐츠 ID, 댓글 ID 등)',
  })
  targetId: number;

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
    default: 0,
    name: 'is_checked',
    nullable: false,
    comment: '확인 여부',
  })
  isChecked: boolean;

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

  @ManyToOne(() => Content, (Content) => Content.alarms)
  @JoinColumn({ name: 'content_id' })
  content: Relation<Content>;

  @ManyToOne(() => Comment, (Comment) => Comment.alarms)
  @JoinColumn({ name: 'comment_id' })
  comment: Relation<Comment>;
}
