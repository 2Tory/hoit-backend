// ** Typeorm Imports
import { Equal, In, Repository } from "typeorm";

// ** Custom Module Imports
import { ChatRoomType, CustomRepository } from "common-nestjs";

// ** Dto Imports
import ChatRoom from "../domain/chat-room.entity";

@CustomRepository(ChatRoom)
export default class ChatRoomRepository extends Repository<ChatRoom>{
  public async findOneGroupByProjectId(projectId: number): Promise<ChatRoom> {
    return await this.findOne({
      where: { projectId: Equal(projectId), roomType: ChatRoomType.GROUP },
    });
  }

  // return await this.createQueryBuilder('profilePosition')
  //     .select('distinct profilePosition.position')
  //     .where('profilePosition.isDeleted = false')
  //     .andWhere('LOWER(profilePosition.position) LIKE :position', {
  //       position: `%${position.toLowerCase()}%`,
  //     })
  //     .getRawMany();
  // }
  public async findOneIndividualByProjectId(projectId: number, userId: number, targetId:number): Promise<ChatRoom> {
    return await this.createQueryBuilder('chatRoom')
      .select('chatRoom')
      .leftJoin('chatRoom.chatRoomMembers', 'chatRoomMember')
      .where('chatRoom.projectId = :projectId', {projectId})
      .where('chatRoom.isDeleted = false')
      .andWhere('chatRoom.roomType =:chatRoomType', {chatRoomType: ChatRoomType.INDIVIDUAL})
      .andWhere('chatRoomMember.userId IN (:...userIds)', { userIds: [userId, targetId] })
      .andWhere('chatRoomMember.isDeleted = false')
      .groupBy('chatRoom.chatRoomId')
      .having('COUNT(DISTINCT chatRoomMember.userId) = 2')
      .getOne();
    }

  public async softDeleteMyProjectChatWithUpdate(projectIds: number[]): Promise<void> {
    await this.update(
      {projectId: In(projectIds), isDeleted: false},
      {isDeleted: true, deletedDate: new Date()}
    )
  }

  public async softDeleteMyPersonalChatWithUpdate(chatRoomIds: number[]): Promise<void> {
    await this.update(
      { chatRoomId: In(chatRoomIds), isDeleted: false, roomType: ChatRoomType.INDIVIDUAL },
      { isDeleted: true, deletedDate: new Date() },
    );
  }
}