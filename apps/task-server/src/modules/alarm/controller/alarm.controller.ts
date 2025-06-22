// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

// ** Module Imports
import AlarmService from '../service/alarm.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class AlarmController {
  constructor(private readonly alarmService: AlarmService) {}

  /**
   * 알림 목록 조회
   * @param projectUid 프로젝트 UID
   * @param memberUid 멤버 UID
   * @returns 알림 목록
   */
  @MessagePattern('alarm.find.all')
  public async getAlarmList(
    projectUid: string,
    memberUid: string,
  ): Promise<any[]> {
    return await this.alarmService.getAlarmList(projectUid, memberUid);
  }
}
