// ** Typeorm Imports
import { ILike, Like, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Stack from '../domain/stack.entity';

@CustomRepository(Stack)
export default class StackRepository extends Repository<Stack> {

  public async findSimilarStack(stack: string): Promise<Stack[]>{
    return await this.find({
      where: { isDeleted: false, stack: ILike(`%${stack}%`) },
      select: ['stack'],
    });
  }
}
