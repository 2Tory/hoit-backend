// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import AuthorityService from '../service/authority.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class AuthorityController {
  constructor(private readonly authorityService: AuthorityService) {}
}
