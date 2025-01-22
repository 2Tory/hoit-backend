// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import InternalPushService from './service/internal-push.service';

@Module({
  imports: [],
  providers: [InternalPushService],
  exports: [InternalPushService],
  controllers: [],
})
export default class InternalPushModule {}
