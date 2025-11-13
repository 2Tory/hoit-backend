// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';
import { ContentStatusEnum, HistoryStatusEnum } from 'common-nestjs';
import { Not, IsNull } from 'typeorm';

// ** Custom Module Imports
import HistoryRepository from '../repository/history.repository';
import History from '../domain/history.entity';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class HistoryService {
  private logger = new Logger(HistoryService.name);

  constructor(private readonly historyRepository: HistoryRepository) {}

  /**
   * 콘텐츠의 이전 상태 전환 기록 조회
   * @param contentId 콘텐츠 ID
   * @param afterStatus 이전 상태 변경 후 상태
   * @returns 이전 상태 전환 기록 (최신)
   */
  public async findPreviousStatusTransition(
    contentId: number,
    afterStatus: ContentStatusEnum,
  ): Promise<History | null> {
    return await this.historyRepository.findOne({
      where: {
        content: { contentId },
        afterStatus,
        isDeleted: false,
      },
      order: { createdDate: 'DESC' },
    });
  }

  /**
   * 콘텐츠 생성 기록 조회
   * @param contentId 콘텐츠 ID
   * @returns 콘텐츠 생성 기록
   */
  public async findContentCreationHistory(
    contentId: number,
  ): Promise<History | null> {
    return await this.historyRepository.findOne({
      where: {
        content: { contentId },
        status: HistoryStatusEnum.CREATE,
        isDeleted: false,
      },
      order: { createdDate: 'ASC' },
    });
  }

  /**
   * 프로젝트의 지연 사유가 있는 기록 조회
   * @param projectUid 프로젝트 UID
   * @returns 지연 사유가 있는 기록 목록
   */
  public async findDelayReasonHistories(
    projectUid: string,
  ): Promise<History[]> {
    return await this.historyRepository.find({
      where: {
        projectUid: projectUid,
        delayReason: Not(IsNull()),
        isDeleted: false,
      },
    });
  }
}
