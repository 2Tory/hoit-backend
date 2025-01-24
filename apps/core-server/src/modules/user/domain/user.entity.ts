// ** Typeorm Imports
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// ** enum, dto, entity Imports
import UserStatusEnum from '../enum/user-status.enum';
import { BaseTimeEntity } from 'hoit-common';
import { IUserResponse } from '../type';

@Entity({ name: 'TB_USER' })
export default class User extends BaseTimeEntity {
  @PrimaryGeneratedColumn({ name: 'user_id' })
  userId: number;

  @Column({
    type: 'varchar',
    length: 120,
    comment: '이메일',
    nullable: false,
  })
  email: string;

  @Column({
    type: 'varchar',
    length: 120,
    comment: '비밀번호',
    nullable: true,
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

  @Column({
    type: 'enum',
    enum: UserStatusEnum,
    comment: '유저 상태',
    nullable: false,
  })
  status: UserStatusEnum;

  @Column({
    type: 'datetime',
    comment: '마지막 로그인 시간',
    name: 'last_login_date',
    nullable: true,
  })
  lastLoginDate: Date;

  @Column({
    type: 'datetime',
    name: 'deleted_date',
    comment: '삭제 시간',
    nullable: true,
  })
  deletedDate: Date;

  public toResponse(): IUserResponse {
    return {
      userId: this.userId,
      email: this.email,
    };
  }
}
