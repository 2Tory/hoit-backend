// ** Typeorm Imports
import { Equal, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Setting from '../domain/system.setting.entity';
import User from '../../user/domain/user.entity';

@CustomRepository(Setting)
export default class SettingRepository extends Repository<Setting> {
  public async findOneThemeByUserId(user: User): Promise<Setting> {
    return await this.findOne({
      where: { userId: Equal(user.userId) },
      select: ['settingId', 'theme', 'fontSize'],
      relations: ['userId'],
    });
  }

  public async findOneAlarmByUserId(user: User): Promise<Setting> {
    return await this.findOne({
      where: { userId: Equal(user.userId) },
      select: [
        'settingId',
        'chat',
        'requestSent',
        'requestReceived',
        'recommendedProject',
      ],
      relations: ['userId'],
    });
  }

  public async findOneLanguageByUserId(user: User): Promise<Setting> {
    return await this.findOne({
      where: { userId: Equal(user.userId) },
      select: ['settingId', 'language'],
      relations: ['userId'],
    });
  }

  public async softDeleteWithUpdate(userId: number): Promise<void> {
    await this.update(
      { userId: Equal(userId), isDeleted: false },
      { isDeleted: true, deletedDate: new Date() },
    );
  }
}
