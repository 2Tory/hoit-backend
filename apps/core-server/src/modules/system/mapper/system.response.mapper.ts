
// ** Dto, Enum, Entity Imports
import { plainToInstance } from 'class-transformer';
import User from '../../user/domain/user.entity';
import Faq from '../domain/system.faq.entity';
import Setting from '../domain/system.setting.entity';
import { FontSizeType, LanguageType, SystemAlarmDto, SystemFaqDto, SystemLanguageDto, SystemThemeDto, ThemeType } from 'common-nestjs';

export class SystemResponseMapper {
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

  public toSystemFaqDto(faqs: Faq[]): SystemFaqDto[] {
    return plainToInstance(SystemFaqDto, faqs, {excludeExtraneousValues: true})
  }
}
