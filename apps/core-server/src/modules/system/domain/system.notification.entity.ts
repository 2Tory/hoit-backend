import { BaseTimeEntity, SystemNotificationType } from 'common-nestjs';
import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import User from '../../user/domain/user.entity';

@Entity({ name: 'TB_NOTIFICATION' })
export default class Notification extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'notification_id',
    comment: 'TB_NOTIFICATION PK',
  })
  notificationId: number;

  @Column({
    type: 'enum',
    enum: SystemNotificationType,
    nullable: false,
    name: 'notification_type',
    comment: '알림(채팅, 보낸요청, 받은요청, 추천 프로젝트)',
  })
  notificationType: SystemNotificationType;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'title',
    comment: '알림제목',
  })
  title: string;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: false,
    name: 'content',
    comment: '알림내용',
  })
  content: string;

  @DeleteDateColumn({ name: 'deleted_date', nullable: true })
  deletedDate: Date;

  @Column({
    type: 'tinyint',
    default: 0,
    name: 'is_deleted',
    nullable: false,
    comment: '삭제 여부',
  })
  isDeleted: boolean;

  @ManyToOne(() => User, (user) => user.notifications, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  userId: Relation<User>;
}
