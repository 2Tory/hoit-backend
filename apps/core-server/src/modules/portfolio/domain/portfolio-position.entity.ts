import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Relation } from "typeorm";
import Portfolio from "./portfolio.entity";

@Entity({ name: 'TB_PORTFOLIO_POSITION' })
export default class PortfolioPosition extends BaseTimeEntity {
  constructor(partial?: Partial<PortfolioPosition>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'portfolio_position_id',
    comment: 'TB_PORTFOLIO_POSITION PK',
  })
  portfolioPositionId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'position',
    comment: '참여 포지션',
  })
  position: string;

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

  @ManyToOne(() => Portfolio, (portfolio) => portfolio.portfolioPositions, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'portfolio_id' })
  portfolioId: Relation<Portfolio>;
}