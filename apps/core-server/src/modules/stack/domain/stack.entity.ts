import { BaseTimeEntity } from 'common-nestjs';
import {
  Column,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
  Unique,
} from 'typeorm';
import ProjectStack from '../../project/domain/project-stack.entity';
import PortfolioStack from '../../portfolio/domain/portfolio-stack.entity';
import ProfileStack from '../../profile/domain/profile-stack.entity';

@Entity({ name: 'TB_STACK' })
@Unique(['stack'])
export default class Stack extends BaseTimeEntity {
  constructor(partial?: Partial<Stack>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'stack_id',
    comment: 'TB_STACK PK',
  })
  stackId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'stack',
    comment: '기술스택',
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

  @OneToMany(() => ProjectStack, (projectStack) => projectStack.stackId)
  projectStacks: Relation<ProjectStack>[];

  @OneToMany(() => ProfileStack, (profileStack) => profileStack.stack)
  profileStacks: Relation<ProfileStack>[];

  @OneToMany(() => PortfolioStack, (portfolioStack) => portfolioStack.stack)
  portfolioStacks: Relation<PortfolioStack>[];
}
