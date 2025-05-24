import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { BaseTimeEntity } from 'common-nestjs';

@Entity({ name: 'TB_TEMPLATE' })
export default class Template extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    unsigned: true,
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
}
