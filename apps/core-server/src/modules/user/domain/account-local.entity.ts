import {
  BadRequestException,
  BaseTimeEntity,
  comparePassword,
} from 'common-nestjs';
import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  Relation,
  Unique,
} from 'typeorm';
import User from './user.entity';

@Entity({ name: 'TB_ACCOUNT_LOCAL' })
export default class AccountLocal extends BaseTimeEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'account_local_id' })
  accountLocalId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'email',
    comment: '이메일',
  })
  email: string;

  @Column({
    type: 'varchar',
    length: 150,
    comment: '비밀번호',
    nullable: false,
  })
  password: string;

  @Column({
    type: 'varchar',
    length: 255,
    comment: '비밀번호 솔트',
    name: 'password_salts',
    nullable: false,
  })
  passwordSalts: string;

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

  @OneToOne(() => User, (user) => user.accountLocal, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  userId: Relation<User>;

  /**
   * 비밀번호 검증
   * @description: 비밀번호를 검증합니다.
   */
  public async validationPassword(password: string): Promise<void> {
    const isValid = await comparePassword(password, this.password);

    if (!isValid) {
      throw new BadRequestException('유저의 비밀번호가 일치하지 않습니다.');
    }
  }
}
