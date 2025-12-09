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
import Portfolio from './portfolio.entity';
import Stack from '../../stack/domain/stack.entity';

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
  portfolioId: Relation<Portfolio>;

  @ManyToOne(() => Stack, (stack) => stack.portfolioStacks, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'stack_id' })
  stack: Relation<Stack>;
}
