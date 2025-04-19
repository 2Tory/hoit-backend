import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { BaseTimeEntity } from '../../../../../../packages/common/dist';

@Entity({ name: 'TB_TEMPLATE' })
export default class Template extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'template_id',
    comment: 'template PK',
  })
  Id: number;

  @Column({
    type: 'json',
    nullable: false,
    comment: 'template 내용',
  })
  description: object;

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
}
