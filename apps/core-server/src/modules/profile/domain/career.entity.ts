import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Relation } from "typeorm";
import { EmploymentStatus } from "../enum/profile.employment-status.enum";
import Profile from "./profile.entity";

@Entity({ name: 'TB_CAREER' })
export default class Career extends BaseTimeEntity {
  constructor(partial?: Partial<Career>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'career_id',
    comment: 'TB_CAREER PK',
  })
  careerId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'company',
    comment: '회사명',
  })
  company: string;

  @Column({
    type: 'varchar',
    length: 7,
    nullable: false,
    name: 'start_career',
    comment: '입사연월',
  })
  startCareer: string;

  @Column({
    type: 'varchar',
    length: 7,
    nullable: true,
    name: 'end_career',
    comment: '퇴사연월',
  })
  endCareer: string;

  @Column({
    type: 'enum',
    enum: EmploymentStatus,
    nullable: true,
    default: EmploymentStatus.RESIGNED,
    name: 'employment_status',
    comment: '재직유무(재직중, 퇴사)',
  })
  status: EmploymentStatus;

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

  @ManyToOne(() => Profile, (profile) => profile.careers, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'profile_id' })
  profile: Relation<Profile>;
}