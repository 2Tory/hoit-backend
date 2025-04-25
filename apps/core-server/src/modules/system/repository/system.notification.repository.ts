// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Notification from "../domain/system.notification.entity";

@CustomRepository(Notification)
export default class NotificationRepository extends Repository<Notification>{}