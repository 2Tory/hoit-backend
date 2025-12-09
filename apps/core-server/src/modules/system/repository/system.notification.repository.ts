// ** Typeorm Imports
import { Equal, Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Notification from "../domain/system.notification.entity";

@CustomRepository(Notification)
export default class NotificationRepository extends Repository<Notification>{

  public async softDeleteWithUpdate(userId: number): Promise<void> {
    await this.update(
      { userId: Equal(userId), isDeleted: false },
      { isDeleted: true, deletedDate: new Date() },
    );
  }}