import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { BaseTimeEntity, AdminAlarmTypeEnum } from 'common-nestjs';
import Content from '../../content/domain/content.entity';
import Comment from '../../comment/domain/comment.entity';

@Entity({ name: 'TB_ADMIN_ALARM' })
export default class AdminAlarm extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    unsigned: true,
    name: 'adminalarm_id',
    comment: 'alarm PK',
  })
  adminAlarmId: number;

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
    nullable: true,
    name: 'member_uid',
    comment: 'member uid',
  })
  memberUid: string;

  @Column({
    type: 'enum',
    enum: AdminAlarmTypeEnum,
    nullable: false,
    comment: '알림 타입',
  })
  type: AdminAlarmTypeEnum;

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

  @ManyToOne(() => Content, (Content) => Content.adminAlarms)
  @JoinColumn({ name: 'content_id' })
  content: Relation<Content>;

  @ManyToOne(() => Comment, (Comment) => Comment.adminAlarms)
  @JoinColumn({ name: 'comment_id' })
  comment: Relation<Comment>;
}
