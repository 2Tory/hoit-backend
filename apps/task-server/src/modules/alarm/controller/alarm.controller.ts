// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import AlarmService from '../service/alarm.service';
import { User } from 'common-nestjs';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class AlarmController {
  constructor(private readonly alarmService: AlarmService) {}

  /**
   * 알림 목록 조회
   * @param data - 프로젝트 UID와 멤버 UID를 포함하는 객체
   * @returns 알림 목록
   */
  @MessagePattern('alarm.find.all')
  public async getAlarmList(
    @Payload()
    data: {
      projectUid: string;
      user: User;
    },
  ): Promise<any[]> {
    return await this.alarmService.getAlarmList(
      data.projectUid,
      data.user.userId,
    );
  }

  /**
   * 알림 읽음 처리
   * @param data - 사용자 정보와 알림 ID를 포함하는 객체
   */
  @MessagePattern('alarm.read')
  public async readAlarm(@Payload()
    data: {
    user: User;
    alarmId: number;
    },
  ): Promise<void> {
    await this.alarmService.readAlarm(data.alarmId);
  }

  /**
   * 알림 전체 읽음 처리
   * @param data - 프로젝트 UID와 사용자 정보를 포함하는 객체
   */
  @MessagePattern('alarm.read.all')
  public async readAllAlarms(@Payload()
    data: {
    projectUid: string;
    user: User;
  },): Promise<void> {
    await this.alarmService.readAllAlarm(data.projectUid, data.user.userId);
  }
}
