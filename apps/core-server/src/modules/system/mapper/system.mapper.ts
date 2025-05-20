
// ** Dto, Enum, Entity Imports
import User from '../../user/domain/user.entity';
import Setting from '../domain/system.setting.entity';
import { FontSizeType, LanguageType, ThemeType } from 'common-nestjs';

export class SystemMapper {
  public toEntityDefaultSystem(
    user: User,
  ): Setting {
    return new Setting({
      userId: user,
      theme: ThemeType.LIGHT,
      fontSize: FontSizeType.NORMAL,
      language: LanguageType.KOREAN
    })
  }

}
