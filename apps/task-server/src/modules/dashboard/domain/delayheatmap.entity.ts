import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { BaseTimeEntity, ContentDelayEnum } from 'common-nestjs';

@Entity({ name: 'TB_DELAY_HEATMAP' })
export default class DelayHeatmap extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    unsigned: true,
    name: 'delay_heatmap_id',
    comment: 'delay heatmap PK',
  })
  delayHeatmapId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'project_uid',
    comment: '프로젝트 uid',
  })
  projectUid: string;

  @Column({
    type: 'datetime',
    nullable: false,
    name: 'date',
    comment: '날짜',
  })
  date: Date;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'part',
    comment: '파트',
  })
  part: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    name: 'worker_uid',
    comment: '작업자 uid',
  })
  workerUid: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    name: 'worker_name',
    comment: '작업자 이름',
  })
  workerName: string;

  @Column({
    type: 'varchar',
    length: 200,
    nullable: false,
    comment: '작업 제목',
  })
  title: string;

  @Column({
    type: 'int',
    nullable: false,
    name: 'delay_day',
    comment: '지연 일수',
  })
  delayDay: number;

  @Column({
    type: 'enum',
    enum: ContentDelayEnum,
    name: 'delay_reason',
    nullable: true,
    comment: '지연 사유',
  })
  delayReason: ContentDelayEnum;
}
