import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Relation } from "typeorm";
import Profile from "./profile.entity";

@Entity({ name: 'TB_PROFILE_URL' })
export default class ProfileUrl extends BaseTimeEntity {
  constructor(partial?: Partial<ProfileUrl>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'profile_url_id',
    comment: 'TB_PROFILE_URL PK',
  })
  profileUrlId: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'profile_url_name',
    comment: '프로필 URL 명',
  })
  profileUrlName: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: false,
    name: 'profile_url',
    comment: '프로필 URL 경로',
  })
  profileUrl: string;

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

  @ManyToOne(() => Profile, (profile) => profile.profileUrls, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'profile_id' })
  profileId: Relation<Profile>;
}