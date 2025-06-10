// ** Typeorm Imports
import { Equal, In, IsNull, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import ProfileSearchKeyword from '../domain/profile.search.entity';

@CustomRepository(ProfileSearchKeyword)
export default class profileSearchKeywordRepository extends Repository<ProfileSearchKeyword> {
  public async findOneByKeyword(userId: number, keyword: string, projectId?: number): Promise<ProfileSearchKeyword> {
    return await this.findOne({
      where: {
        isDeleted: false,
        userId: Equal(userId),
        keyword: keyword,
        projectId: projectId === -1 ? IsNull() : Equal(projectId),
      },
    });
  }
}
