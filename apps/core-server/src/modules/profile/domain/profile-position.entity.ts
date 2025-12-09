import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Relation } from "typeorm";
import Profile from "./profile.entity";

@Entity({ name: 'TB_PROFILE_POSITION' })
export default class ProfilePosition extends BaseTimeEntity {
  constructor(partial?: Partial<ProfilePosition>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'profile_position_id',
    comment: 'TB_PROFILE_POSITION PK',
  })
  profilePositionId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'position',
    comment: '활동 포지션',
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

  @ManyToOne(() => Profile, (profile) => profile.profilePositions, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'profile_id' })
  profileId: Relation<Profile>;
}