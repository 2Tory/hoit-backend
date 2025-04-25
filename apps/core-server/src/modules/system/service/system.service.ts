// ** Nest Imports
import { Injectable, Logger } from "@nestjs/common";

// ** Custom Module Imports
import NotificationRepository from "../repository/system.notification.repository";
import SettingRepository from "../repository/system.setting.repository";

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class SystemService {
    constructor(
        private readonly notificationRepository: NotificationRepository,
        private readonly settingRepository: SettingRepository
    ){}

    private logger = new Logger(SystemService.name);
}