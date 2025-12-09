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
import Content from '../../content/domain/content.entity';
import Comment from '../../comment/domain/comment.entity';

@Entity({ name: 'TB_MENTION' })
export default class Mention extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    unsigned: true,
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
    default: 0,
    name: 'is_deleted',
    nullable: false,
    comment: '삭제 여부',
  })
  isDeleted: boolean;

  @DeleteDateColumn({ name: 'deleted_date', nullable: true })
  deletedDate: Date;

  @ManyToOne(() => Content, (Content) => Content.mentions)
  @JoinColumn({ name: 'content_id' })
  content: Relation<Content>;

  @ManyToOne(() => Comment, (Comment) => Comment.mentions)
  @JoinColumn({ name: 'comment_id' })
  comment: Relation<Comment>;
}
