import { BaseTimeEntity } from "common-nestjs";
import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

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

    deletedDate

    isDeleted
}
