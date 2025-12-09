import { BaseTimeEntity } from 'common-nestjs';
import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import User from '../../user/domain/user.entity';
import ChatRoom from './chat-room.entity';
import ChatRoomMember from './chat-room.member.entity';

@Entity({ name: 'TB_CHAT_MESSAGE' })
export default class ChatMessage extends BaseTimeEntity {
  constructor(partial?: Partial<ChatMessage>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'chat_message_id',
    comment: 'TB_CHAT_MESSAGE PK',
  })
  chatMessageId: number;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: false,
    name: 'message',
    comment: '메세지',
  })
  message: string;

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

  @ManyToOne(() => ChatRoom, (chatRoom) => chatRoom.chatMessages, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'chat_room_id' })
  chatRoom: Relation<ChatRoom>;

  @ManyToOne(() => User, (user) => user.chatMessages, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  userId: Relation<User>;

  // @OneToMany(() => ChatRoomMember, (chatRoomMember) => chatRoomMember.lastReadMessage)
  // lastReadMessage: ChatRoomMember;
}
