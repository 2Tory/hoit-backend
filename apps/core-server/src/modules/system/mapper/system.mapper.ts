
// ** Dto, Enum, Entity Imports
import User from '../../user/domain/user.entity';
import Setting from '../domain/system.setting.entity';
import { FontSizeType, LanguageType, SystemAlarmDto, SystemLanguageDto, SystemThemeDto, ThemeType } from 'common-nestjs';

export class SystemMapper {
  public toEntityDefaultSystem(user: User): Setting {
    return new Setting({
      userId: user,
      theme: ThemeType.LIGHT,
      fontSize: FontSizeType.NORMAL,
      language: LanguageType.KOREAN,
    });
  }

  public toSystemThemeDto(setting: Setting): SystemThemeDto {
    return {
      settingId: setting.settingId,
      userId: setting.userId.userId,
      theme: setting.theme,
      fontSize: setting.fontSize
    };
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

  public toSystemLanguageDto(setting: Setting): SystemLanguageDto {
    return {
      settingId: setting.settingId,
      userId: setting.userId.userId,
      language: setting.language
    };
  }
}
