import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Relation } from "typeorm";
import User from "../../user/domain/user.entity";
import PortfolioPosition from "./portfolio-position.entity";
import PortfolioStack from "./portfolio-stack.entity";
import PortfolioImage from "./portfolio-image.entity";
import PortfolioUrl from "./portfolio-url.entity";

@Entity({ name: 'TB_PORTFOLIO' })
export default class Portfolio extends BaseTimeEntity {
  constructor(partial?: Partial<Portfolio>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'portfolio_id',
    comment: 'TB_PORTFOLIO PK',
  })
  portfolioId: number;

  @Column({
    type: 'varchar',
    length: 10,
    nullable: false,
    name: 'portfolio_title',
    comment: '포트폴리오명',
  })
  portfolioTitle: string;

  @Column({
    type: 'int',
    nullable: false,
    name: 'personnal',
    comment: '참여인원',
  })
  personnal: number;

  @Column({
    type: 'varchar',
    length: 7,
    nullable: false,
    name: 'start_period',
    comment: '시작 기간',
  })
  startPeriod: string;

  @Column({
    type: 'varchar',
    length: 7,
    nullable: false,
    name: 'end_period',
    comment: '종료 기간',
  })
  endPeriod: string;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: false,
    name: 'description',
    comment: '설명',
  })
  description: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'deployment',
    comment: '배포현황',
  })
  deployment: string;

  @Column({
    type: 'int',
    default: 0,
    name: 'display_order',
    nullable: true,
    comment: '순서',
  })
  displayOrder: number;


  @Column({
    type: 'varchar',
    length: 500,
    nullable: false,
    name: 'performance',
    comment: '성과',
  })
  performance: string;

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

  @ManyToOne(() => User, (user) => user.portfolioId, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  userId: Relation<User>;

  @OneToMany(
    () => PortfolioPosition,
    (portfolioPosition) => portfolioPosition.portfolioId,
  )
  portfolioPositions: Relation<PortfolioPosition>[];

  @OneToMany(
    () => PortfolioStack,
    (portfolioStack) => portfolioStack.portfolioId,
  )
  portfolioStacks: Relation<PortfolioStack>[];

  @OneToMany(
    () => PortfolioImage,
    (portfolioImage) => portfolioImage.portfolioId,
  )
  portfolioImages: Relation<PortfolioImage>[];

  @OneToMany(() => PortfolioUrl, (portfolioUrl) => portfolioUrl.portfolioId)
  portfolioUrls: Relation<PortfolioUrl>[];
}