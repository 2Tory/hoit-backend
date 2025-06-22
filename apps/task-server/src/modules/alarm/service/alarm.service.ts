// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import AlarmRepository from '../repository/alarm.repository';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class AlarmService {
  constructor(private readonly alarmRepository: AlarmRepository) {}

  private logger = new Logger(AlarmService.name);

  /**
   * 알림 목록 조회
   * @param projectUid 프로젝트 UID
   * @param memberUid 멤버 UID
   * @returns 알림 목록
   */
  public async getAlarmList(
    projectUid: string,
    memberUid: string,
  ): Promise<any[]> {
    return await this.alarmRepository.find({
      where: { projectUid, memberUid, isChecked: false },
      order: { createdDate: 'DESC' },
    });
  }
}
