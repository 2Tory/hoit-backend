import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import ProjectTag from "./project-tag.entity";

@Entity({ name: 'TB_TAG' })
export default class Tag extends BaseTimeEntity {
    
    @PrimaryGeneratedColumn({type: 'int', name: 'tag_id', comment: 'TB_TAG PK'})
    tagId: number;

    @Column({
        type: 'varchar',
        length: 100,
        nullable: false,
        name: 'tag',
        comment: '서비스 태크(주식, 부동산, 채팅)',
    })
    tag: string;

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

    @OneToMany(() => ProjectTag, projectTag => projectTag.tagId)
    projectTagId: ProjectTag[];
}
