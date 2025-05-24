// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import AuthorityRepository from '../repository/authority.repository';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class AuthorityService {
  constructor(private readonly authorityRepository: AuthorityRepository) {}

  private logger = new Logger(AuthorityService.name);
}
