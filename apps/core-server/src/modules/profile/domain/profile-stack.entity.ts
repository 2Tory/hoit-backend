import { BaseTimeEntity } from 'common-nestjs';
import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ProfileLevel } from '../enum/profile.level.enum';
import Profile from './profile.entity';

@Entity({ name: 'TB_PROFILE_STACK' })
export default class ProfileStack extends BaseTimeEntity {
  constructor(partial?: Partial<ProfileStack>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'profile_stack_id',
    comment: 'TB_PROFILE_STACK PK',
  })
  profileStackId: number;

  @Column({
    type: 'enum',
    enum: ProfileLevel,
    nullable: false,
    name: 'level',
    comment: '숙련도(초급, 중급, 고급, 특급)',
  })
  level: ProfileLevel;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'stack',
    comment: '스택',
  })
  stack: string;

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

  @ManyToOne(() => Profile, (profile) => profile.profileStacks, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'profile_id' })
  profileId: Profile;
}
