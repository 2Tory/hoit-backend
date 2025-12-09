// ** Nest Imports
import { Module } from "@nestjs/common";

// ** Typeorm Imports
import { TypeOrmModule } from "@nestjs/typeorm";
import { TypeOrmExModule } from "common-nestjs";

// ** Custom Module Imports
import SystemService from "./service/system.service";
import SystemController from "./controller/system.controller";
import Notification from "./domain/system.notification.entity";
import Setting from "./domain/system.setting.entity";
import NotificationRepository from "./repository/system.notification.repository";
import SettingRepository from "./repository/system.setting.repository";
import Faq from "./domain/system.faq.entity";
import FaqRepository from "./repository/system.faq.repository";

@Module({
  imports: [
    TypeOrmModule.forFeature([Notification, Setting, Faq]),
    TypeOrmExModule.forCustomRepository([NotificationRepository, SettingRepository, FaqRepository]),
  ],
  exports: [SystemService],
  controllers: [SystemController],
  providers: [SystemService],
})
export default class SystemModule {}