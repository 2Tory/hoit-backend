
// ** Dto, Enum, Entity Imports
import { plainToInstance } from 'class-transformer';
import User from '../../user/domain/user.entity';
import Faq from '../domain/system.faq.entity';
import Setting from '../domain/system.setting.entity';
import { FontSizeType, LanguageType, SystemAlarmDto, SystemFaqDto, SystemLanguageDto, SystemThemeDto, ThemeType } from 'common-nestjs';

export class SystemMapper {
  public toEntityDefaultSystem(user: User): Setting {
    return new Setting({
      userId: user,
      theme: ThemeType.LIGHT,
      fontSize: FontSizeType.NORMAL,
      language: LanguageType.KOREAN,
    });
  }
}
