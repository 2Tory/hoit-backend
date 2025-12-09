import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import {
  BaseTimeEntity,
  ContentDelayEnum,
  ContentStatusEnum,
  HistoryStatusEnum,
} from 'common-nestjs';
import Content from '../../content/domain/content.entity';

@Entity({ name: 'TB_HISTORY' })
export default class History extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    unsigned: true,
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
    type: 'enum',
    enum: ContentStatusEnum,
    nullable: true,
    comment: '변경 전 상태',
    name: 'before_status',
  })
  beforeStatus: ContentStatusEnum | null;

  @Column({
    type: 'enum',
    enum: ContentStatusEnum,
    nullable: true,
    comment: '변경 후 상태',
    name: 'after_status',
  })
  afterStatus: ContentStatusEnum | null;

  @Column({
    type: 'int',
    comment: '상태 변경에 대한 순서',
    nullable: true,
  })
  order: number;

  @Column({
    type: 'enum',
    enum: ContentDelayEnum,
    nullable: true,
    comment: '지연 사유',
    name: 'delay_reason',
  })
  delayReason: ContentDelayEnum | null;

  @Column({
    type: 'text',
    nullable: false,
    comment: '변경 내용',
  })
  detail: string;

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

  @ManyToOne(() => Content, (Content) => Content.historys, { nullable: false })
  @JoinColumn({ name: 'content_id' })
  content: Relation<Content>;
}
