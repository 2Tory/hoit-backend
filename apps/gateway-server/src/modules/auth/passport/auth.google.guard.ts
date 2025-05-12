// ** Nest Imports
import { Injectable } from '@nestjs/common';

// ** Passport Imports
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {}