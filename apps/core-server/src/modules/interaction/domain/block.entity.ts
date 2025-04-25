import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import User from "../../user/domain/user.entity";
import { TargetType } from "../enum/target-type.enum";

@Entity({ name: 'TB_BLOCK' })
export default class Block extends BaseTimeEntity {
  
    @PrimaryGeneratedColumn({ type: 'int', name: 'block_id', comment: 'TB_BLOCK PK' })
    blockId: number;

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

    @ManyToOne(() => User, user => user.blocks, {
        onDelete: 'CASCADE',
        nullable: false,
    })
    @JoinColumn({ name: 'user_id' })
    userId: User;
}