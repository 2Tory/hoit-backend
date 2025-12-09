// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import AccountLocal from '../domain/account-local.entity';

@CustomRepository(AccountLocal)
export default class AccountLocalRepository extends Repository<AccountLocal> {
  public async findByEmail(email: string): Promise<AccountLocal | undefined> {
    return await this.findOne({ where: { email }, relations: ['userId'] });
  }

  public async existsByEmail(email: string): Promise<boolean> {
    return (await this.count({ where: { email } })) > 0;
  }

  public async softDeleteWithUpdate(accountLocalId: number): Promise<void> {
    await this.update(accountLocalId, {isDeleted: true, deletedDate: new Date()})
  }
}
