import { BaseTimeEntity } from "common-nestjs";
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { SystemNotificationType } from "../enum/system.notification-type.enum";
import User from "../../user/domain/user.entity";

@Entity({ name: 'TB_NOTIFICATION' })
export default class Notification extends BaseTimeEntity {

    @PrimaryGeneratedColumn({type: 'int', name: 'notification_id', comment: 'TB_NOTIFICATION PK'})
    notificationId: number;

    @Column({
        type: 'enum',
        enum: SystemNotificationType,
        nullable: false,
        name: 'notification_type',
        comment: '알림(채팅, 보낸요청, 받은요청, 추천 프로젝트)',
    })
    notificationType: SystemNotificationType;

    @Column({
        type: 'varchar',
        length: 100,
        nullable: false,
        name: 'title',
        comment: '알림제목',
    })
    title: string;

    @Column({
        type: 'varchar',
        length: 500,
        nullable: false,
        name: 'content',
        comment: '알림내용',
    })
    content: string

    @ManyToOne(() => User, user => user.notifications, {
        onDelete: 'CASCADE',
        nullable: false,
    })
    @JoinColumn({ name: 'user_id' })
    userId: User;
}