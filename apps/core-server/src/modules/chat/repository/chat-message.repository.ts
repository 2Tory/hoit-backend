// ** Typeorm Imports
import { Brackets, Equal, Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import ChatMessage from "../domain/chat-message.entity";
import ChatRoomMember from "../domain/chat-room.member.entity";

@CustomRepository(ChatMessage)
export default class ChatMessageRepository extends Repository<ChatMessage>{

  public async findAllByUserIdAndChatRoomId(chatRoomId: number) {
    return await this.createQueryBuilder('message')
      .select([
        'message.chatMessageId as chatMessageId',
        'message.message as message',
        'message.createdDate as createdDate',
        'user.userId as userId',
        'user.name as name',
        'message.chatRoom as chatRoomId',
      ])
      .addSelect((sub) => {
        return sub
          .select('COUNT(*)')
          .from(ChatRoomMember, 'member')
          .where('member.chatRoom = message.chatRoom')
          .andWhere('member.isDeleted = false')
          .andWhere(
            new Brackets((qb) => {
              qb.where('member.lastReadMessage IS NULL').orWhere(
                'member.lastReadMessage < message.chatMessageId',
              );
            }),
          );
      }, 'unReadCount')
      .innerJoin('message.userId', 'user')
      .where('message.chatRoom = :chatRoomId', { chatRoomId })
      .andWhere('message.isDeleted = false')
      .orderBy('message.createdDate', 'ASC')
      .getRawMany();
  }

  public async findOneLastMessage(chatRoomId: number): Promise<ChatMessage> {
    return await this.findOne({
      select: ['chatMessageId'],
      where: {chatRoom: Equal(chatRoomId), isDeleted: false},
      order: {chatMessageId: 'DESC'}
    })
  }
}