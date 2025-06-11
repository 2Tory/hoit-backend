// ** Typeorm Imports
import { Equal, In, Repository } from "typeorm";

// ** Custom Module Imports
import { ChatRoomType, CustomRepository } from "common-nestjs";

// ** Dto Imports
import ChatRoom from "../domain/chat-room.entity";

@CustomRepository(ChatRoom)
export default class ChatRoomRepository extends Repository<ChatRoom>{
  public async findOneByProjectId(projectId: number, chatRoomType: ChatRoomType): Promise<ChatRoom> {
    return await this.findOne({
      where: { projectId: Equal(projectId), roomType: chatRoomType },
    });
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