import { BaseTimeEntity } from "common-nestjs";
import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import User from "./user.entity";

@Entity({ name: 'TB_ACCOUNT_GOOGLE' })
export default class AccountGoogle extends BaseTimeEntity{
  
  @PrimaryGeneratedColumn({ type: 'int', name: 'account_google_id' })
  accountGoogleId: number;

  @OneToOne(() => User, user => user.accountGoogle, { 
    onDelete: 'CASCADE',
    nullable: false, 
  })
  @JoinColumn({ name: 'user_id' })
  userId: User;

  @Column({ 
    type: 'varchar',
    length: 255, 
    nullable: false,
    name: 'google_key',
    comment: '구글 키' 
  })
  googleKey: string;
}