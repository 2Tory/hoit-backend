import { BaseTimeEntity } from "common-nestjs";
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { ProposalStatus } from "../enum/engineer-proposal.status.enum";
import Project from "../../project/domain/project.entity";
import Part from "../../project/domain/part.entity";
import User from "../../user/domain/user.entity";

@Entity({ name: 'TB_ENGINEER_PROPOSAL' })
export default class EngineerProposal extends BaseTimeEntity {

    @PrimaryGeneratedColumn({type: 'int', name: 'engineer_proposal_id', comment: 'TB_ENGINEER_PROPOSAL PK'})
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

    @ManyToOne(() => Project, project => project.engineerProposales, {
        onDelete: 'CASCADE',
        nullable: false,
    })
    @JoinColumn({ name: 'project_id' })
    projectId: Project;

    @ManyToOne(() => Part, part => part.engineerProposales, {
        onDelete: 'CASCADE',
        nullable: false,
    })
    @JoinColumn({ name: 'part_id' })
    partId: Part;

    @ManyToOne(() => User, user => user.engineerProposales, {
        onDelete: 'CASCADE',
        nullable: false,
    })
    @JoinColumn({ name: 'user_id' })
    userId: User;
}