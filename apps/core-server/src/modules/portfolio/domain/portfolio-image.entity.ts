import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Relation } from "typeorm";
import Portfolio from "./portfolio.entity";

@Entity({ name: 'TB_PORTFOLIO_IMAGE' })
export default class PortfolioImage extends BaseTimeEntity {
  constructor(partial?: Partial<PortfolioImage>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'portfolio_image_id',
    comment: 'TB_PORTFOLIO_IMAGE PK',
  })
  portfolioImageId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'image_file_name',
    comment: '이미지/파일 명',
  })
  imageFileName: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: false,
    name: 'image_file_path',
    comment: '이미지/파일 경로',
  })
  imageFilePath: string;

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

  @ManyToOne(() => Portfolio, (portfolio) => portfolio.portfolioImages, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'portfolio_id' })
  portfolioId: Relation<Portfolio>;
}