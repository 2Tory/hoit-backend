import { BaseTimeEntity } from 'common-nestjs';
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
import Project from '../../project/domain/project.entity';

@Entity({ name: 'TB_PROFILE_SEARCH_KEYWORD' })
export default class ProfileSearchKeyword extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'keyword_id',
    comment: 'TB_PROFILE_SEARCH_KEYWORD PK',
  })
  keywordId: number;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: false,
    name: 'keyword',
    comment: '키워드',
  })
  keyword: string;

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

  @ManyToOne(() => User, (user) => user.keywords, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  userId: Relation<User>;

  @ManyToOne(() => Project, (project) => project.keywords, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'project_id' })
  projectId: Relation<Project>;
}
