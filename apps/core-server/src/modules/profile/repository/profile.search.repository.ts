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
  ): Promise<ProfileSearchKeyword> {
    return await this.findOne({
      where: {
        isDeleted: false,
        userId: Equal(userId),
        keyword: keyword,
      },
    });
  }

  public async findAllSearchKeyword(userId: number): Promise<ProfileSearchKeyword[]> {
    return this.createQueryBuilder('profileSearchKeyword')
    .select([
      'profileSearchKeyword.keyword as keyword', // DISTINCT keyword
      'profileSearchKeyword.createdDate as createdDate',
    ])
    .where('profileSearchKeyword.userId = :userId', { userId })
    .andWhere('profileSearchKeyword.isDeleted = false')
    .orderBy('createdDate', 'DESC')
    .limit(10)
    .getRawMany();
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
