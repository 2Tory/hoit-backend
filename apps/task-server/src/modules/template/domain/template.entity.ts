import {
  Column,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BaseTimeEntity } from 'common-nestjs';

@Entity({ name: 'TB_TEMPLATE' })
export default class Template extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    unsigned: true,
    name: 'template_id',
    comment: '템플릿 PK',
  })
  templateId: number;

  @Column({
    type: 'varchar',
    length: 200,
    nullable: false,
    name: 'template_name',
    comment: '템플릿 이름',
  })
  templateName: string;

  @Column({
    type: 'text',
    nullable: false,
    comment: '템플릿 내용',
  })
  description: string;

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
