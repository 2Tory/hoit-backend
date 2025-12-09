// ** Typeorm Imports
import { Equal, In, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import ProjectSearchKeyword from '../domain/project.search.entity';

@CustomRepository(ProjectSearchKeyword)
export default class projectSearchKeywordRepository extends Repository<ProjectSearchKeyword> {

  public async softDeleteWithUpdateByUserId(userId: number): Promise<void> {
      await this.update({userId: Equal(userId), isDeleted: false}, {isDeleted: true, deletedDate: new Date()})
    }
}
