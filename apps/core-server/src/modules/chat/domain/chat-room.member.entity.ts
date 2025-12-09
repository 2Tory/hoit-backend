import { BaseTimeEntity } from "common-nestjs";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Relation } from "typeorm";
import User from "../../user/domain/user.entity";
import ChatRoom from "./chat-room.entity";
import ChatMessage from "./chat-message.entity";

@Entity({ name: 'TB_CHAT_ROOM_MEMBER' })
export default class ChatRoomMember extends BaseTimeEntity {
  constructor(partial?: Partial<ChatRoom>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'chat_room_member_id',
    comment: 'TB_CHAT_ROOM_MEMBER PK',
  })
  chatRoomMemberId: number;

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

  @ManyToOne(() => ChatRoom, (chatRoom) => chatRoom.chatRoomMembers, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'chat_room_id' })
  chatRoom: Relation<ChatRoom>;

  @ManyToOne(() => User, (user) => user.chatRoomMembers, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  userId: Relation<User>;

  @ManyToOne(() => ChatMessage, (chatMessage) => chatMessage.chatMessageId, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'last_read_message_id' })
  lastReadMessage: Relation<ChatMessage>;
}