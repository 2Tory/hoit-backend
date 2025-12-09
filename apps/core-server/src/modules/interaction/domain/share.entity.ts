import { BaseTimeEntity, TargetType } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Relation } from "typeorm";
import User from "../../user/domain/user.entity";

@Entity({ name: 'TB_SHARE' })
export default class Share extends BaseTimeEntity {
  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'share_id',
    comment: 'TB_SHARE PK',
  })
  shareId: number;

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

  @ManyToOne(() => User, (user) => user.shares, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  userId: Relation<User>;
}