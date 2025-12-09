import { BaseTimeEntity, ExitReasonType, FontSizeType, LanguageType, ThemeType } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import User from "../../user/domain/user.entity";

@Entity({ name: 'TB_FAQ' })
export default class Faq extends BaseTimeEntity {
  constructor(partial?: Partial<Faq>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({ type: 'int', name: 'faq_id', comment: 'TB_FAQ PK' })
  faqId: number;

  @Column({
    type: 'varchar',
    name: 'question',
    nullable: false,
    length: 100,
    comment: '질문',
  })
  question: string;

  @Column({
    type: 'varchar',
    name: 'answer',
    nullable: false,
    length: 500,
    comment: '답변',
  })
  answer: string;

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
}