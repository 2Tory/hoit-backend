import { BaseTimeEntity, ProposalStatus } from 'common-nestjs';
import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import Project from '../../project/domain/project.entity';
import Part from '../../project/domain/part.entity';
import User from '../../user/domain/user.entity';

@Entity({ name: 'TB_ENGINEER_PROPOSAL' })
export default class EngineerProposal extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'engineer_proposal_id',
    comment: 'TB_ENGINEER_PROPOSAL PK',
  })
  engineerProposalId: number;

  @Column({
    type: 'enum',
    enum: ProposalStatus,
    default: ProposalStatus.PROPOSED,
    nullable: false,
    name: 'proposal_status',
    comment: '제안상태(제안, 제안취소, 승인, 거절, 수락)',
  })
  proposalStatus: ProposalStatus;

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

  @ManyToOne(() => Project, (project) => project.engineerProposals, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'project_id' })
  projectId: Relation<Project>;

  @ManyToOne(() => Part, (part) => part.engineerProposals, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'part_id' })
  partId: Relation<Part>;

  @ManyToOne(() => User, (user) => user.engineerProposals, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  userId: Relation<User>;
}
