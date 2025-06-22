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

  /**
   * 알림 읽음 처리
   * @param projectUid 프로젝트 UID
   * @param memberUid 멤버 UID
   * @param alarmId 알림 ID
   */
  public async readAlarm(
    projectUid: string,
    memberUid: string,
    alarmId: number,
  ): Promise<void> {
    const alarm = await this.alarmRepository.findOne({
      where: { alarmId, projectUid, memberUid },
    });

    if (!alarm) {
      this.logger.warn(`알람을 찾을 수 없습니다: ${alarmId}`);
      return;
    }

    alarm.isChecked = true;
    await this.alarmRepository.save(alarm);
  }

  /**
   * 알림 전체 읽음 처리
   * @param projectUid 프로젝트 UID
   * @param memberUid 멤버 UID
   */
  public async readAllAlarm(
    projectUid: string,
    memberUid: string,
  ): Promise<void> {
    const alarms = await this.getAlarmList(projectUid, memberUid);
    if (alarms.length === 0) {
      return;
    }

    for (const alarm of alarms) {
      if (!alarm.isChecked) {
        alarm.isChecked = true;
        await this.alarmRepository.save(alarm);
      }
    }
  }
}
