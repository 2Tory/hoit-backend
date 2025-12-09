import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { BaseTimeEntity } from 'common-nestjs';

@Entity({ name: 'TB_TASK_CHART' })
export default class TaskChart extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    unsigned: true,
    name: 'task_chart_id',
    comment: 'task chart PK',
  })
  taskChartId: number;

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
    type: 'int',
    nullable: false,
    name: 'in_progress_count',
    comment: '진행 중 작업 개수',
  })
  inProgressCount: number;
}
