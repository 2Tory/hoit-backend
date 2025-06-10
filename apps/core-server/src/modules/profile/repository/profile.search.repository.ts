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
        projectId: projectId === null ? IsNull() : Equal(projectId),
      },
    });
  }

  public async findAllSearchKeyword(
    userId: number,
    projectId?: number,
  ): Promise<ProfileSearchKeyword[]> {
    // projectId가 주어졌을 때
    if (projectId !== null && projectId !== undefined) {
      return this.createQueryBuilder('profileSearchKeyword')
        .select([
          'profileSearchKeyword.projectId as projectId',
          'profileSearchKeyword.createdDate as createdDate',
          'profileSearchKeyword.keyword as keyword',
        ])
        .where('profileSearchKeyword.userId = :userId', { userId })
        .andWhere('profileSearchKeyword.isDeleted = false')
        .andWhere('profileSearchKeyword.projectId = :projectId', { projectId })
        .orderBy('profileSearchKeyword.createdDate', 'DESC')
        .limit(10)
        .getRawMany();
    } else {
      return this.createQueryBuilder('profileSearchKeyword')
        .select([
          'profileSearchKeyword.keyword as keyword', // DISTINCT keyword
          'MAX(profileSearchKeyword.createdDate) as createdDate',
        ])
        .where('profileSearchKeyword.userId = :userId', { userId })
        .andWhere('profileSearchKeyword.isDeleted = false')
        .groupBy('profileSearchKeyword.keyword')
        .orderBy('createdDate', 'DESC')
        .limit(10)
        .getRawMany();
    }
  }

  public async findSimilarKeyword(keyword: string): Promise<ProfileSearchKeyword[]>{
      return await this.createQueryBuilder('profileSearchKeyword')
        .select('distinct profileSearchKeyword.keyword')
        .where('profileSearchKeyword.isDeleted = false')
        .andWhere('LOWER(profileSearchKeyword.keyword) LIKE :keyword', {
          keyword: `%${keyword.toLowerCase()}%`,
        })
        .getRawMany();
    }
  
}
