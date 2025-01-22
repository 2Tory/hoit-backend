// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import UserService from '@/src/modules/user/service/user.service';

// ** Swagger Imports
import { ApiTags } from '@nestjs/swagger';

// ** Utils Imports

// ** Dto Imports

@ApiTags('Internal Log Controller')
@Controller({ path: '/internal/log', version: '1' })
export default class InternalLogController {
  constructor(private readonly userService: UserService) {}
}
