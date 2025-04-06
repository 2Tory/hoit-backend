import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';
import BaseTimeEntity from '@hoit/common/entity/BaseTime.Entity';
import RequestUserSaveDto from '@hoit/common/dto/user/user/user.save.dto';
import { comparePassword } from '@hoit/common/util/password';
import { BadRequestException } from '@hoit/common';

@Entity({ name: 'TB_USER' })
@Unique(['email'])
export default class User extends BaseTimeEntity {
  constructor(email: string, password: string, passwordSalts: string) {
    super();
    this.email = email;
    this.password = password;
    this.passwordSalts = passwordSalts;
  }

  @PrimaryGeneratedColumn({ type: 'int', name: 'user_id' })
  userId: number;

  @Column({
    type: 'varchar',
    length: 50,
    comment: '이메일',
    nullable: false,
  })
  email: string;

  @Column({
    type: 'varchar',
    length: 150,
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
