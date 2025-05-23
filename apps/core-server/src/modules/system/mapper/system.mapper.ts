
// ** Dto, Enum, Entity Imports
import User from '../../user/domain/user.entity';
import Setting from '../domain/system.setting.entity';
import { FontSizeType, LanguageType, SystemAlarmDto, ThemeType } from 'common-nestjs';

export class SystemMapper {
  public toEntityDefaultSystem(user: User): Setting {
    return new Setting({
      userId: user,
      theme: ThemeType.LIGHT,
      fontSize: FontSizeType.NORMAL,
      language: LanguageType.KOREAN,
    });
  }

  public toSystemAlarmDto(setting: Setting): SystemAlarmDto {
    return {
      settingId: setting.settingId,
      userId: setting.userId.userId,
      chat: setting.chat,
      requestSent: setting.requestSent,
      requestReceived: setting.requestReceived,
      recommendedProject: setting.recommendedProject,
    };
  }
}
