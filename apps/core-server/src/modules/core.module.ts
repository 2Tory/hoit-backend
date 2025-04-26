// ** Nest Imports
import { Module } from '@nestjs/common';

// ** Custom Module Imports
import UserModule from './user/user.module';
import ProfileModule from './profile/profile.module';
import ChatModule from './chat/chat.module';
import EngineerModule from './engineer/engineer.module';
import InteractionModule from './interaction/interaction.module';
import PortfolioModule from './portfolio/portfolio.module';
import SystemModule from './system/system.module';
import TagModule from './tag/tag.module';

@Module({
  imports: [
    UserModule,
    ChatModule,
    EngineerModule,
    InteractionModule,
    PortfolioModule,
    ProfileModule,
    SystemModule,
    TagModule,
  ],
  providers: [],
  exports: [],
  controllers: [],
})
export default class CoreModule {}
