import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import User from "../../user/domain/user.entity";
import { TargetType } from "../enum/target-type.enum";

@Entity({ name: 'TB_REPORT' })
export default class Report extends BaseTimeEntity {
  
    @PrimaryGeneratedColumn({ type: 'int', name: 'report_id', comment: 'TB_REPORT PK' })
    reportId: number;

    @Column({
        type: 'enum',
        enum: TargetType,
        nullable: false,
        name: 'target_type',
        comment: '종류(프로젝트, 프로필)',
    })
    targetType: TargetType;

    @Column({
        type: 'int',
        nullable: false,
        name: 'target_id',
        comment: '프로젝트, 프로필 ID',
    })
    targetId: number;

    @Column({
        type: 'varchar',
        length: 500,
        nullable: false,
        name: 'reason',
        comment: '신고사유',
    })
    reason: string;

    @ManyToOne(() => User, user => user.reports, {
        onDelete: 'CASCADE',
        nullable: false,
    })
    @JoinColumn({ name: 'user_id' })
    userId: User;
}