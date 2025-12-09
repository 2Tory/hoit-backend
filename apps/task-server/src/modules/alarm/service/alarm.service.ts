// ** Nest Imports
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Utils Imports
// ** Dto Imports
import { NotFoundException, User } from 'common-nestjs';
import { Equal } from 'typeorm';

// ** Custom Module Imports
import AlarmRepository from '../repository/alarm.repository';

@Injectable()
export default class AlarmService {
  constructor(
    private readonly alarmRepository: AlarmRepository,
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  private logger = new Logger(AlarmService.name);

  /**
   * 알림 목록 조회
   */
  public async getAlarmList(user: User): Promise<any[]> {
    const projectMemberUidList = await this.userServiceClient
      .send('user.find.project.one.internal', user)
      .toPromise();

    if (!projectMemberUidList || projectMemberUidList.length === 0) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    const alarmLists = await Promise.all(
      projectMemberUidList.map(async (memberUid: string) => {
        const alarmList = await this.alarmRepository.find({
          where: { memberUid: Equal(memberUid), isDeleted: false },
          order: { createdDate: 'DESC' },
        });
        return alarmList && alarmList.length > 0 ? alarmList : [];
      }),
    );

    const merged = alarmLists.reduce((acc, list) => acc.concat(list), []);
    return merged.sort((a, b) => {
      const ta = new Date(a.createdDate).getTime();
      const tb = new Date(b.createdDate).getTime();
      return tb - ta;
    });
  }

  /**
   * 알림 읽음 처리
   * @param alarmId 알림 ID
   */
  public async readAlarm(alarmId: number): Promise<void> {
    const alarm = await this.alarmRepository.findOne({
      where: { alarmId },
    });

    if (!alarm) {
      throw new NotFoundException('알림을 찾을 수 없습니다.');
    }

    console.log('alarm', alarm);

    alarm.isChecked = true;
    await this.alarmRepository.save(alarm);
  }

  /**
   * 알림 전체 읽음 처리
   */
  public async readAllAlarm(user: User): Promise<void> {
    const alarms = await this.getAlarmList(user);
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
