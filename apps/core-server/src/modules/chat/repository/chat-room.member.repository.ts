// ** Typeorm Imports
import { Equal, In, Not, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import ChatRoomMember from '../domain/chat-room.member.entity';

@CustomRepository(ChatRoomMember)
export default class ChatRoomMemberRepository extends Repository<ChatRoomMember> {
  public async findAllChatRoomId(userId: number): Promise<number[]> {
    const chat = await this.find({
      where: { userId: Equal(userId), isDeleted: false },
      relations: ['chatRoom'],
    });
    return chat.map((c) => c.chatRoom.chatRoomId);
  }

  public async findAllActiveMember(
    chatRoomId: number,
  ): Promise<ChatRoomMember[]> {
    return await this.find({
      where: { chatRoom: Equal(chatRoomId), isDeleted: false },
      relations: ['userId'],
    });
  }

  public async findOneMember(userId: number): Promise<ChatRoomMember> {
    return await this.findOne({
      where: {userId: Equal(userId), isDeleted: false},
      relations: ['userId']
    })
  }

  public async softDeleteWithUpdate(
    userId: number,
    chatRoomId: number,
  ): Promise<void> {
    await this.update(
      { chatRoom: Equal(chatRoomId), userId: Equal(userId) },
      { isDeleted: true, deletedDate: new Date() },
    );
  }

  public async softDeleteMyAllWithUpdate(userId: number): Promise<void> {
    await this.update(
      { userId: Equal(userId), isDeleted: false },
      { isDeleted: true, deletedDate: new Date() },
    );
  }

  public async updateLastReadMessageId(userId: number, chatRoomId: number, chatMessageId: number): Promise<void> {
    await this.update(
      { userId: {userId}, chatRoom: { chatRoomId }, isDeleted: false },
      { lastReadMessage: { chatMessageId } },
    );
  }

  public async updateLastReadMessageIdInChat(userIds: number[], chatRoomId: number, chatMessageId: number): Promise<void> {
    await this.update(
      { userId: In(userIds), chatRoom: { chatRoomId }, isDeleted: false },
      { lastReadMessage: { chatMessageId } },
    );
  }

  public async findOneOtherUser(userId: number, chatRoomId: number): Promise<ChatRoomMember> {
    return await this.findOne({
      where: {chatRoom: Equal(chatRoomId), userId: Not(userId), isDeleted: false},
      relations: ['userId'],
    })
  }
}
