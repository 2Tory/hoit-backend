import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BaseTimeEntity } from '../../../../../../packages/common/dist';
import HistoryStatusEnum from '../../../../../../packages/common-nestjs/libs/enum/history.status.enum';
import Content from '@/src/modules/content/domain/content.entity';

@Entity({ name: 'TB_HISTORY' })
export default class History extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'history_id',
    comment: 'history PK',
  })
  historyId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'project_uid',
    comment: '프로젝트 uid',
  })
  projectUid: string;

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
    type: 'enum',
    enum: HistoryStatusEnum,
    nullable: false,
    comment: '행동 타입',
  })
  status: HistoryStatusEnum;

  @Column({
    type: 'text',
    nullable: false,
    comment: '변경 내용',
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


  @ManyToOne(() => Content, (Content) => Content.historys, { nullable: false })
  @JoinColumn({ name: 'content_id' })
  content: Content;
}
