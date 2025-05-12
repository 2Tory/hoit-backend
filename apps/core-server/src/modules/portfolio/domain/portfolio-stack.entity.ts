import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import Portfolio from "./portfolio.entity";

@Entity({ name: 'TB_PORTFOLIO_STACK' })
export default class PortfolioStack extends BaseTimeEntity {
  constructor(partial?: Partial<PortfolioStack>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'portfolio_stack_id',
    comment: 'TB_PORTFOLIO_STACK PK',
  })
  portfolioStackId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'stack',
    comment: '기술 스택',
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

  @ManyToOne(() => Portfolio, (portfolio) => portfolio.portfolioStacks, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'portfolio_id' })
  portfolioId: Portfolio;
}