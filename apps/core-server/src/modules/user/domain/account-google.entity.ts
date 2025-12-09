import { BaseTimeEntity } from 'common-nestjs';
import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import User from './user.entity';

@Entity({ name: 'TB_ACCOUNT_GOOGLE' })
export default class AccountGoogle extends BaseTimeEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'account_google_id' })
  accountGoogleId: number;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: false,
    name: 'google_key',
    comment: '구글 키',
  })
  googleKey: string;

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

  @OneToOne(() => User, (user) => user.accountGoogle, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  userId: Relation<User>;
}
