import {
  Column,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BaseTimeEntity, ContentStatusEnum } from 'common-nestjs';

@Entity({ name: 'TB_AVERAGE_STAY_TIME' })
export default class AverageStayTime extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    unsigned: true,
    name: 'average_stay_time_id',
    comment: 'average_stay_time_id PK',
  })
  averageStayTimeId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'project_uid',
    comment: '프로젝트 uid',
  })
  projectUid: string;

  @Column({
    type: 'enum',
    enum: ContentStatusEnum,
    nullable: false,
    comment: '변경 전 상태',
    name: 'before_status',
  })
  beforeStatus: ContentStatusEnum;

  @Column({
    type: 'enum',
    enum: ContentStatusEnum,
    nullable: false,
    comment: '변경 후 상태',
    name: 'after_status',
  })
  afterStatus: ContentStatusEnum;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'step_name',
    comment: '단계 이름 (예: 생성 → 배정)',
  })
  stepName: string;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: false,
    default: 0,
    name: 'total_days',
    comment: '총 일수',
  })
  totalDays: number;

  @Column({
    type: 'int',
    unsigned: true,
    nullable: false,
    default: 0,
    comment: '횟수',
  })
  count: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: false,
    default: 0,
    name: 'average_days',
    comment: '평균 일수',
  })
  averageDays: number;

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
}
