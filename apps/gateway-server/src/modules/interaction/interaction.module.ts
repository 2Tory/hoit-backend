// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import InteractionController from './controller/interaction.controller';
import { ClientProxyModule } from '../proxy/proxy.module';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [],
  controllers: [InteractionController],
  providers: [],
})
export default class InteractionModule {}
