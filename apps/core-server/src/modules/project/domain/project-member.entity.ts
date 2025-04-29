import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import Project from "./project.entity";
import { ProjectMemberSpot } from "../enum/project.spot.enum";
import { ProjectMemberRole } from "../enum/project.role.enum";
import Part from "./part.entity";
import User from "../../user/domain/user.entity";

@Entity({ name: 'TB_PROJECT_MEMBER' })
export default class ProjectMember extends BaseTimeEntity {
    
    @PrimaryGeneratedColumn({type: 'int', name: 'member_id', comment: 'TB_PROJECT_MEMBER PK'})
    projectMemberId: number;

    @Column({
        type: 'uuid',
        nullable: false,
        default: () => 'uuid_generate_v4()',
        name: 'project_member_uid',
        comment: '프로젝트 멤버 uid',
    })
    projectMemberUid: string

    @Column({
        type: 'enum',
        enum: ProjectMemberSpot,
        nullable: false,
        name: 'spot',
        comment: '직위(메이커, 엔지니어)',
    })
    spot: ProjectMemberSpot

    @Column({
        type: 'enum',
        enum: ProjectMemberRole,
        nullable: false,
        name: 'role',
        comment: '직책(CREATER, LEADER, MEMBER)',
    })
    role: ProjectMemberRole

    @Column({
        type: 'varchar',
        length: 7,
        nullable: false,
        default: 'ffffff',
        name: 'color_code',
        comment: '멤버 색상(HEX)',
    })
    colorCode: string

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

    @ManyToOne(() => Project, project => project.projectMembers, {
            onDelete: 'CASCADE',
            nullable: false,
      })
    @JoinColumn({ name: 'project_id' })
    projectId: Project;

    @ManyToOne(() => User, user => user.projectMembers, {
        onDelete: 'CASCADE',
        nullable: false,
    })
    @JoinColumn({ name: 'user_id' })
    userId: User;

    @ManyToOne(() => Part, part => part.projectMembers, {
        onDelete: 'CASCADE',
        nullable: false,
    })
    @JoinColumn({ name: 'part_id' })
    partId: Part;
}