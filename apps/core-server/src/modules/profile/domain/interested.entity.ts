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

@Entity({ name: 'TB_INTERESTED' })
export default class Interested extends BaseTimeEntity {
  constructor(partial?: Partial<Interested>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'interested_id',
    comment: 'TB_INTERESTED PK',
  })
  interestedId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'field',
    comment: '관심 분야',
  })
  field: string;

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

  @ManyToOne(() => Profile, (profile) => profile.interested, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'profile_id' })
  profileId: Relation<Profile>;
}
