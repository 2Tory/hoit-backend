import {
  Column,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import {
  AuthorityLevelEnum, AuthorityStepEnum,
  AuthorityTypeEnum,
  BaseTimeEntity,
} from 'common-nestjs';

@Entity({ name: 'TB_AUTHORITY' })
export default class Authority extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    unsigned: true,
    name: 'authority_id',
    comment: 'authority PK',
  })
  authorityId: number;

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
    enum: AuthorityStepEnum,
    nullable: false,
    comment: '권한 단계',
  })
  step: AuthorityStepEnum;

  @Column({
    type: 'enum',
    enum: AuthorityTypeEnum,
    nullable: false,
    comment: '권한 종류',
  })
  type: AuthorityTypeEnum;

  @Column({
    type: 'enum',
    enum: AuthorityLevelEnum,
    nullable: false,
    comment: '권한 레벨',
  })
  level: AuthorityLevelEnum;

  @Column({
    type: 'tinyint',
    default: 0,
    name: 'is_deleted',
    nullable: false,
    comment: '삭제 여부',
  })
  isDeleted: boolean;

  @Column({
    type: 'tinyint',
    default: 0,
    name: 'is_template',
    nullable: false,
    comment: '템플릿 여부',
  })
  isTemplate: boolean;

  @DeleteDateColumn({ name: 'deleted_date', nullable: true })
  deletedDate: Date;
}
