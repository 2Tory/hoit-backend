// ** Typeorm Imports
import { Equal, In, Repository } from 'typeorm';

// ** Custom Module Imports
import { ChatRoomType, CustomRepository } from 'common-nestjs';

// ** Dto Imports
import ChatRoom from '../domain/chat-room.entity';

@CustomRepository(ChatRoom)
export default class ChatRoomRepository extends Repository<ChatRoom> {
  public async findAllInfo(userId: number): Promise<any[]> {
    const lastMessageSubQuery = this.createQueryBuilder('sub')
      .subQuery()
      .select('cm.chat_message_id')
      .from('TB_CHAT_MESSAGE', 'cm')
      .where('cm.chat_room_id = chatRoom.chat_room_id')
      .orderBy('cm.created_date', 'DESC')
      .limit(1)
      .getQuery();

    return await this.createQueryBuilder('chatRoom')
      .select([
        'chatRoom.chatRoomId as chatRoomId',
        'chatRoom.roomType as roomType',
        'project.projectId as projectId',
        'project.title as title',
      ])
      .innerJoin(
        'chatRoom.chatRoomMembers',
        'chatRoomMember',
        'chatRoomMember.userId = :userId And chatRoomMember.isDeleted = false',
        { userId },
      )
      .addSelect((sub) => {
        return sub
          .select('cm.chatMessageId')
          .from('TB_CHAT_MESSAGE', 'cm')
          .where('cm.chat_room_id = chatRoom.chat_room_id')
          .orderBy('cm.created_date', 'DESC')
          .limit(1);
      }, 'lastMessageId')
      .addSelect((sub) => {
        return sub
          .select('cm.message')
          .from('TB_CHAT_MESSAGE', 'cm')
          .where('cm.chat_room_id = chatRoom.chat_room_id')
          .orderBy('cm.created_date', 'DESC')
          .limit(1);
      }, 'lastMessage')
      .addSelect((subQuery) => {
        return subQuery
          .select('cm.created_date')
          .from('TB_CHAT_MESSAGE', 'cm')
          .where('cm.chat_room_id = chatRoom.chat_room_id')
          .orderBy('cm.created_date', 'DESC')
          .limit(1);
      }, 'lastMessageCreatedDate')
      .addSelect(
        `CASE WHEN chatRoomMember.lastReadMessage < (${lastMessageSubQuery}) THEN 1 ELSE 0 END`,
        'unRead',
      )
      .innerJoin('chatRoom.projectId', 'project')
      .where('chatRoom.isDeleted = false')
      .orderBy('lastMessageCreatedDate', 'DESC')
      .withDeleted()
      .getRawMany();
  }


  public async findOneGroupByProjectId(projectId: number): Promise<ChatRoom> {
    return await this.findOne({
      where: { projectId: Equal(projectId), roomType: ChatRoomType.GROUP },
    });
  }

  public async findOneIndividualByProjectId(
    projectId: number,
    userId: number,
    targetId: number,
  ): Promise<ChatRoom> {
    return await this.createQueryBuilder('chatRoom')
      .select('chatRoom')
      .leftJoin('chatRoom.chatRoomMembers', 'chatRoomMember')
      .where('chatRoom.projectId = :projectId', { projectId })
      .where('chatRoom.isDeleted = false')
      .andWhere('chatRoom.roomType =:chatRoomType', {
        chatRoomType: ChatRoomType.INDIVIDUAL,
      })
      .andWhere('chatRoomMember.userId IN (:...userIds)', {
        userIds: [userId, targetId],
      })
      .andWhere('chatRoomMember.isDeleted = false')
      .groupBy('chatRoom.chatRoomId')
      .having('COUNT(DISTINCT chatRoomMember.userId) = 2')
      .getOne();
  }

  public async findOneByMakerChatRoom(userId: number, chatRoomId: number): Promise<ChatRoom> {
    return await this.createQueryBuilder('chatRoom')
      .innerJoinAndSelect('chatRoom.chatRoomMembers', 'chatRoomMember','chatRoomMember.userId = :userId AND chatRoomMember.isDeleted = false', { userId })
      .innerJoin('chatRoom.projectId', 'project', 'project.userId = :userId AND project.isDeleted = false', {userId})
      .where('chatRoom.chatRoomId = :chatRoomId', { chatRoomId })
      .andWhere('chatRoom.isDeleted = false')
      .getOne();
  }

  public async findByUserIdAndChatRoomId(
    userId: number,
    chatRoomId: number,
  ): Promise<ChatRoom> {
    return await this.createQueryBuilder('chatRoom')
      .innerJoinAndSelect(
        'chatRoom.chatRoomMembers',
        'chatRoomMember',
        'chatRoomMember.userId = :userId AND chatRoomMember.isDeleted = false',
        { userId },
      )
      .where('chatRoom.chatRoomId = :chatRoomId', { chatRoomId })
      .andWhere('chatRoom.isDeleted = false')
      .getOne();
  }

  public async findOneByChatRoomId(chatRoomId: number): Promise<ChatRoom> {
      return await this.findOne({
        where: { isDeleted: false, chatRoomId },
        relations: [
          'projectId',
          'chatRoomMembers',
          'chatRoomMembers.userId',
          'chatRoomMembers.userId.profileId',
          'projectId.userId',
        ],
        withDeleted: true,
      });
  }

  public async softDeleteWithUpdate(chatRoomId: number): Promise<void> {
    await this.update(
      { chatRoomId, isDeleted: false },
      { isDeleted: true, deletedDate: new Date() },
    );
  }
}
