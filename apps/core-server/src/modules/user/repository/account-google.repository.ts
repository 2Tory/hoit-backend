// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';
import AccountGoogle from '../domain/account-google.entity';

// ** Dto Imports

@CustomRepository(AccountGoogle)
export default class AccountGoogleRepository extends Repository<AccountGoogle> {
  public async findByGoogleKey(
    googleKey: string,
  ): Promise<AccountGoogle | undefined> {
    return await this.findOne({ where: { googleKey }, relations: ['userId'] });
  }

  public async existsByGoogleKey(googleKey: string): Promise<boolean> {
    return (await this.count({ where: { googleKey } })) > 0;
  }

  public async softDeleteWithUpdate(accountGoogleId: number): Promise<void> {
    await this.update(accountGoogleId, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }
}
