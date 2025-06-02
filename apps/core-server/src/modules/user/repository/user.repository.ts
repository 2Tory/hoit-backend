// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import User from '../domain/user.entity';

@CustomRepository(User)
export default class UserRepository extends Repository<User> {
  public async findOneWithLoginType(userId: number): Promise<User> {
    return await this.findOne({
      where: { userId, isDeleted: false },
      relations: ['accountLocal', 'accountGoogle'],
    });
  }

  public async softDeleteWithUpdate(userId: number): Promise<void> {
    await this.update(userId, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }

}
