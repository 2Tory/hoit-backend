// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';
import { ContentStatusEnum } from 'common-nestjs';

// ** Custom Module Imports
import HistoryService from '../../history/service/history.service';
import AverageStayTimeRepository from '../repository/average.stay.time.repository';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

// dayjs 플러그인 확장
dayjs.extend(utc);
dayjs.extend(timezone);

@Injectable()
export default class AverageStayTimeService {
  private readonly logger = new Logger(AverageStayTimeService.name);

  constructor(
    private readonly historyService: HistoryService,
    private readonly averageStayTimeRepository: AverageStayTimeRepository,
  ) {}

  /**
   * 상태 변경 시 평균 체류 시간 통계 업데이트
   * @param contentId 콘텐츠 ID
   * @param projectUid 프로젝트 UID
   * @param beforeStatus 변경 전 상태
   * @param afterStatus 변경 후 상태
   * @param transitionTime 상태 변경 시간
   */
  public async updateAverageStayTimeOnStatusChange(
    contentId: number,
    projectUid: string,
    beforeStatus: ContentStatusEnum,
    afterStatus: ContentStatusEnum,
    transitionTime: Date,
  ): Promise<void> {
    const stepName = this.getStepName(beforeStatus, afterStatus);
    if (!stepName) {
      return;
    }

    // workerUid 할당과 관련된 특별한 상태 전환 3가지:
    // 배정은 상태가 아니라 이벤트이므로 WAIT → WAIT는 발생하지 않음
    // 1. WAIT → REJECT (배정 → 거절): 배정 후 거절
    // 2. REJECT → WAIT (거절 → 재배정): 거절 후 재배정
    // 3. WAIT → IN_PROGRESS (배정 → 진행): 배정 후 작업 시작
    let startDate: Date;
    if (
      (beforeStatus === ContentStatusEnum.WAIT &&
        afterStatus === ContentStatusEnum.REJECT) ||
      (beforeStatus === ContentStatusEnum.REJECT &&
        afterStatus === ContentStatusEnum.WAIT) ||
      (beforeStatus === ContentStatusEnum.WAIT &&
        afterStatus === ContentStatusEnum.IN_PROGRESS)
    ) {
      if (
        beforeStatus === ContentStatusEnum.WAIT &&
        afterStatus === ContentStatusEnum.REJECT
      ) {
        // 배정 → 거절: 배정 시점부터 거절 시점까지
        // 1. workerUid 할당 기록 찾기 (배정 시점)
        const assignmentHistory =
          await this.historyService.findWorkerAssignmentHistory(contentId);
        if (assignmentHistory) {
          startDate = assignmentHistory.createdDate;
        } else {
          // 할당 기록이 없으면 콘텐츠 생성 기록 사용
          const creationHistory =
            await this.historyService.findContentCreationHistory(contentId);
          if (!creationHistory) {
            this.logger.warn(
              `콘텐츠 생성 기록을 찾을 수 없습니다. contentId: ${contentId}`,
            );
            return;
          }
          startDate = creationHistory.createdDate;
        }
      } else if (
        beforeStatus === ContentStatusEnum.REJECT &&
        afterStatus === ContentStatusEnum.WAIT
      ) {
        // 거절 → 재배정: 거절 시점부터 재배정 시점까지
        // 1. REJECT 상태가 시작된 시점 찾기 (거절 시점)
        const rejectHistory =
          await this.historyService.findPreviousStatusTransition(
            contentId,
            ContentStatusEnum.REJECT,
          );
        if (rejectHistory) {
          startDate = rejectHistory.createdDate;
        } else {
          // 거절 기록이 없으면 콘텐츠 생성 기록 사용
          const creationHistory =
            await this.historyService.findContentCreationHistory(contentId);
          if (!creationHistory) {
            this.logger.warn(
              `콘텐츠 생성 기록을 찾을 수 없습니다. contentId: ${contentId}`,
            );
            return;
          }
          startDate = creationHistory.createdDate;
        }
      } else {
        // WAIT → IN_PROGRESS (배정 → 진행): 배정 시점부터 진행 시점까지
        // 1. workerUid 할당 기록 찾기 (배정 시점)
        const assignmentHistory =
          await this.historyService.findWorkerAssignmentHistory(contentId);
        if (assignmentHistory) {
          startDate = assignmentHistory.createdDate;
        } else {
          // 할당 기록이 없으면 콘텐츠 생성 기록 사용
          const creationHistory =
            await this.historyService.findContentCreationHistory(contentId);
          if (!creationHistory) {
            this.logger.warn(
              `콘텐츠 생성 기록을 찾을 수 없습니다. contentId: ${contentId}`,
            );
            return;
          }
          startDate = creationHistory.createdDate;
        }
      }
    } else {
      // 일반적인 상태 전환
      const previousHistory =
        await this.historyService.findPreviousStatusTransition(
          contentId,
          beforeStatus,
        );

      if (previousHistory) {
        startDate = previousHistory.createdDate;
      } else {
        // 이전 History가 없으면 콘텐츠 생성 기록에서 시작 시간 사용 (초기 상태 전환인 경우)
        const creationHistory =
          await this.historyService.findContentCreationHistory(contentId);
        if (!creationHistory) {
          this.logger.warn(
            `콘텐츠 생성 기록을 찾을 수 없습니다. contentId: ${contentId}`,
          );
          return;
        }
        startDate = creationHistory.createdDate;
      }
    }

    // 체류 시간 계산
    const days = dayjs(transitionTime).diff(startDate, 'day', true);

    // 통계 테이블에서 해당 상태 전환 통계 조회
    const existingStat = await this.averageStayTimeRepository.findOne({
      where: {
        projectUid,
        beforeStatus,
        afterStatus,
        isDeleted: false,
      },
    });

    if (existingStat) {
      // 기존 통계 업데이트
      existingStat.totalDays = Number(
        (existingStat.totalDays + days).toFixed(2),
      );
      existingStat.count += 1;
      existingStat.averageDays = Number(
        (existingStat.totalDays / existingStat.count).toFixed(2),
      );
      await this.averageStayTimeRepository.save(existingStat);
    } else {
      // 새 통계 생성
      const newStat = this.averageStayTimeRepository.create({
        projectUid,
        beforeStatus,
        afterStatus,
        stepName,
        totalDays: days,
        count: 1,
        averageDays: days,
        isDeleted: false,
      });
      await this.averageStayTimeRepository.save(newStat);
    }
  }

  /**
   * 배정 이벤트 시 평균 체류 시간 통계 업데이트 (생성 → 배정)
   * 배정은 상태 변경이 아니라 이벤트이므로 별도 처리 필요
   * @param contentId 콘텐츠 ID
   * @param projectUid 프로젝트 UID
   * @param assignmentTime 배정 시간 (workerUid 할당 시간)
   */
  public async updateAverageStayTimeOnAssignment(
    contentId: number,
    projectUid: string,
    assignmentTime: Date,
  ): Promise<void> {
    const stepName = '생성 → 배정';
    const beforeStatus = ContentStatusEnum.WAIT;
    const afterStatus = ContentStatusEnum.WAIT;

    // 시작 시점: 콘텐츠 생성 기록
    const creationHistory =
      await this.historyService.findContentCreationHistory(contentId);
    if (!creationHistory) {
      this.logger.warn(
        `콘텐츠 생성 기록을 찾을 수 없습니다. contentId: ${contentId}`,
      );
      return;
    }

    const startDate = creationHistory.createdDate;

    // 체류 시간 계산
    const days = dayjs(assignmentTime).diff(startDate, 'day', true);

    // 통계 테이블에서 해당 상태 전환 통계 조회
    const existingStat = await this.averageStayTimeRepository.findOne({
      where: {
        projectUid,
        beforeStatus,
        afterStatus,
        isDeleted: false,
      },
    });

    if (existingStat) {
      // 기존 통계 업데이트
      existingStat.totalDays = Number(
        (existingStat.totalDays + days).toFixed(2),
      );
      existingStat.count += 1;
      existingStat.averageDays = Number(
        (existingStat.totalDays / existingStat.count).toFixed(2),
      );
      await this.averageStayTimeRepository.save(existingStat);
    } else {
      // 새 통계 생성
      const newStat = this.averageStayTimeRepository.create({
        projectUid,
        beforeStatus,
        afterStatus,
        stepName,
        totalDays: days,
        count: 1,
        averageDays: days,
        isDeleted: false,
      });
      await this.averageStayTimeRepository.save(newStat);
    }
  }

  /**
   * 상태 전환 이름 반환
   */
  private getStepName(
    beforeStatus: ContentStatusEnum,
    afterStatus: ContentStatusEnum,
  ): string | null {
    const stepNameMap: { [key: string]: string } = {
      [`${ContentStatusEnum.WAIT}_${ContentStatusEnum.WAIT}`]: '생성 → 배정',
      [`${ContentStatusEnum.WAIT}_${ContentStatusEnum.REJECT}`]: '배정 → 거절',
      [`${ContentStatusEnum.REJECT}_${ContentStatusEnum.WAIT}`]:
        '거절 → 재배정',
      [`${ContentStatusEnum.WAIT}_${ContentStatusEnum.IN_PROGRESS}`]:
        '배정 → 진행',
      [`${ContentStatusEnum.REJECT}_${ContentStatusEnum.IN_PROGRESS}`]:
        '거절 → 진행',
      [`${ContentStatusEnum.IN_PROGRESS}_${ContentStatusEnum.DONE}`]:
        '진행 → 완료',
      [`${ContentStatusEnum.IN_PROGRESS}_${ContentStatusEnum.HOLD}`]:
        '진행 → 보류',
      [`${ContentStatusEnum.DONE}_${ContentStatusEnum.COMPLETE}`]:
        '완료 → 종료',
      [`${ContentStatusEnum.DONE}_${ContentStatusEnum.REOPEN}`]:
        '완료 → 재작업',
      [`${ContentStatusEnum.REOPEN}_${ContentStatusEnum.DONE}`]:
        '재작업 → 완료',
      [`${ContentStatusEnum.HOLD}_${ContentStatusEnum.IN_PROGRESS}`]:
        '보류 → 진행',
    };

    return stepNameMap[`${beforeStatus}_${afterStatus}`] || null;
  }
}
