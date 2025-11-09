// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';
import { ContentStatusEnum } from 'common-nestjs';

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
}
