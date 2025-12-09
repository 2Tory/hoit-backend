import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Relation } from "typeorm";
import Portfolio from "./portfolio.entity";

@Entity({ name: 'TB_PORTFOLIO_URL' })
export default class PortfolioUrl extends BaseTimeEntity {
  constructor(partial?: Partial<PortfolioUrl>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'portfolio_url_id',
    comment: 'TB_PORTFOLIO_URL PK',
  })
  portfolioUrlId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'url_name',
    comment: '참여 프로젝트 url 명',
  })
  urlName: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'url_path',
    comment: '참여 프로젝트 url 경로',
  })
  urlPath: string;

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

  @ManyToOne(() => Portfolio, (portfolio) => portfolio.portfolioUrls, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'portfolio_id' })
  portfolioId: Relation<Portfolio>;
}