import { BaseTimeEntity } from 'common-nestjs';
import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import Profile from './profile.entity';

@Entity({ name: 'TB_AWARDS' })
export default class Awards extends BaseTimeEntity {
  constructor(partial?: Partial<Awards>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'awards_id',
    comment: 'TB_AWARDS PK',
  })
  awardsId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'awards',
    comment: '수상내역',
  })
  awards: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: false,
    name: 'awards_detail',
    comment: '수상내용',
  })
  awardsDetail: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'awards_organization',
    comment: '수상기관',
  })
  awardsOrganization: string;

  @Column({
    type: 'varchar',
    length: 7,
    nullable: false,
    name: 'awards_date',
    comment: '수상일',
  })
  awardsDate: string;

  @DeleteDateColumn({ name: 'deleted_date', nullable: true })
  deletedDate: Date;

  @Column({
    type: 'tinyint',
    default: 0,
    name: 'is_deleted',
    nullable: false,
    comment: '삭제 여부',
  })
  isDeleted: boolean;

  @ManyToOne(() => Profile, (profile) => profile.awards, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'profile_id' })
  profileId: Relation<Profile>;
}
