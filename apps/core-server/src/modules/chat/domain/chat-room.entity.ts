import { BaseTimeEntity, ChatRoomType } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Relation } from "typeorm";
import Project from "../../project/domain/project.entity";
import ChatRoomMember from "./chat-room.member.entity";
import ChatMessage from "./chat-message.entity";

@Entity({ name: 'TB_CHAT_ROOM' })
export default class ChatRoom extends BaseTimeEntity {
  constructor(partial?: Partial<ChatRoom>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'chat_room_id',
    comment: 'TB_CHAT_ROOM PK',
  })
  chatRoomId: number;

  @Column({
    type: 'enum',
    enum: ChatRoomType,
    nullable: false,
    name: 'room_type',
    comment: '채팅종류(개인, 그룹)',
  })
  roomType: ChatRoomType;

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

  @ManyToOne(() => Project, (project) => project.chatRooms, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'project_id' })
  projectId: Relation<Project>;

  @OneToMany(() => ChatRoomMember, (chatRoomMember) => chatRoomMember.chatRoom)
  chatRoomMembers: Relation<ChatRoomMember>[];

  @OneToMany(() => ChatMessage, (chatMessage) => chatMessage.chatRoom)
  chatMessages: Relation<ChatMessage>[];
}