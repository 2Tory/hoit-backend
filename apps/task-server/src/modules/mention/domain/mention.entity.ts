import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BaseTimeEntity } from '../../../../../../packages/common/dist';
import Content from '@/src/modules/content/domain/content.entity';
import Comment from '@/src/modules/comment/domain/comment.entity';

@Entity({ name: 'TB_MENTION' })
export default class Mention extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'mention_id',
    comment: 'mention PK',
  })
  mentionId: number;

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
    length: 100,
    nullable: false,
    name: 'target_uid',
    comment: '멘션 대상 uid',
  })
  targetUid: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'target_name',
    comment: '멘션 대상 이름',
  })
  targetName: string;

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

  @ManyToOne(() => Content, (Content) => Content.mentions)
  @JoinColumn({ name: 'content_id' })
  content: Content;

  @ManyToOne(() => Comment, (Comment) => Comment.mentions)
  @JoinColumn({ name: 'comment_id' })
  comment: Comment;
}
