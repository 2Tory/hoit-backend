// ** Typeorm Imports
// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';
import { Repository } from 'typeorm';

// ** Dto Imports
import User from '../domain/user.entity';

@CustomRepository(User)
export default class UserRepository extends Repository<User> {
  public async findOneWithLoginType(userId: number): Promise<User> {
    return await this.findOne({
      where: { userId, isDeleted: false },
      relations: ['accountLocal', 'accountGoogle', 'profileId'],
    });
  }

  public async softDeleteWithUpdate(userId: number): Promise<void> {
    await this.update(userId, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }

  public async findOneByEmail(email: string): Promise<User | null> {
    return await this.findOne({
      where: { accountLocal: { email }, isDeleted: false },
      relations: ['accountLocal', 'accountGoogle'],
    });
  }
}
