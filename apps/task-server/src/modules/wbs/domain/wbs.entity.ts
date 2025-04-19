import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { BaseTimeEntity } from '../../../../../../packages/common/dist';
import Ticket from '@/src/modules/ticket/domain/ticket.entity';

@Entity({ name: 'TB_WBS' })
export default class Wbs extends BaseTimeEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'wbs_id', comment: 'WBS PK' })
  wbsId: number;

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
    length: 200,
    nullable: false,
    comment: 'WBS 제목',
  })
  title: string;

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

  @OneToMany(() => Ticket, (Ticket) => Ticket.wbs)
  tickets: Ticket[];
}
