// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Stack from '../domain/stack.entity';

@CustomRepository(Stack)
export default class StackRepository extends Repository<Stack> {}
