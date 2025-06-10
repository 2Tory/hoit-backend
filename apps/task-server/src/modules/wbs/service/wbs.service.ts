// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import WbsRepository from '../repository/wbs.repository';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class WbsService {
  constructor(private readonly wbsRepository: WbsRepository) {}

  private logger = new Logger(WbsService.name);

  /**
   * WBS 전체 리스트 조회
   */
  public async findAll() {
    const where: any = { isDeleted: false };
    const wbs = await this.wbsRepository.find({
      where,
      order: {
        createdDate: 'DESC',
      },
    });

    return wbs.map((wbs) => {
      return {
        wbsId: wbs.wbsId,
        title: wbs.title,
        projectUid: wbs.projectUid,
        createrUid: wbs.createrUid,
        createdDate: wbs.createdDate,
      };
    });
  }
}
