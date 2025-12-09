import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Relation } from "typeorm";
import Profile from "./profile.entity";

@Entity({ name: 'TB_CERTIFICATE' })
export default class Certificate extends BaseTimeEntity {
  constructor(partial?: Partial<Certificate>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'certificate_id',
    comment: 'TB_CERTIFICATE PK',
  })
  certificateId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'certificate_name',
    comment: '자격증명',
  })
  certificateName: string;

  @Column({
    type: 'varchar',
    length: 7,
    nullable: false,
    name: 'acquisition_date',
    comment: '취득일자',
  })
  acquisitionDate: string;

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

  @ManyToOne(() => Profile, (profile) => profile.certificates, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'profile_id' })
  profileId: Relation<Profile>;
}