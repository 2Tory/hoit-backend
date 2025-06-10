// ** Typeorm Imports
import { Equal, In, IsNull, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import ProfileSearchKeyword from '../domain/profile.search.entity';

@CustomRepository(ProfileSearchKeyword)
export default class profileSearchKeywordRepository extends Repository<ProfileSearchKeyword> {
  public async findOneByKeyword(
    userId: number,
    keyword: string,
    projectId?: number,
  ): Promise<ProfileSearchKeyword> {
    return await this.findOne({
      where: {
        isDeleted: false,
        userId: Equal(userId),
        keyword: keyword,
        projectId: projectId === -1 ? IsNull() : Equal(projectId),
      },
    });
  }

  public async findAllSearchKeyword(userId: number, projectId?: number): Promise<ProfileSearchKeyword[]> {
    const queryBuilder = this.createQueryBuilder('profileSearchKeyword')
      .select([
        'profileSearchKeyword.projectId as projectId',
        'profileSearchKeyword.createdDate as createdDate',
        'profileSearchKeyword.keyword as keyword',
      ])
      .where('profileSearchKeyword.userId = :userId', { userId })
      .andWhere('profileSearchKeyword.isDeleted = false');

    // projectId가 주어졌을 때만 조건 추가
    if (projectId !== null && projectId !== undefined) {
      queryBuilder.andWhere('profileSearchKeyword.projectId = :projectId', { projectId,});
    }

    return await queryBuilder
      .orderBy('profileSearchKeyword.createdDate', 'DESC')
      .limit(10)
      .getRawMany();
  }
  
}
