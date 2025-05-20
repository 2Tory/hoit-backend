// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import NotificationRepository from '../repository/system.notification.repository';
import SettingRepository from '../repository/system.setting.repository';
import Setting from '../domain/system.setting.entity';
import User from '../../user/domain/user.entity';
import { SystemMapper } from '../mapper/system.mapper';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class SystemService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
    private readonly settingRepository: SettingRepository,
  ) {}

  private logger = new Logger(SystemService.name);
  private mapper = new SystemMapper();

  /**
   * 기본 세팅 저장
   * @description: 유저의 기본 세팅을 저장합니다.
   */
  public async save(user: User): Promise<Setting> {
    const system = this.mapper.toEntityDefaultSystem(user)
    return await this.settingRepository.save(system)
  }
}
