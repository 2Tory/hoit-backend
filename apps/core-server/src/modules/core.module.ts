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
import ProjectModule from './project/project.module';
import StackModule from './stack/stack.module';
import SearchModule from './search/search.module';

@Module({
  imports: [
    UserModule,
    ChatModule,
    EngineerModule,
    InteractionModule,
    PortfolioModule,
    SearchModule,
    ProfileModule,
    SystemModule,
    ProjectModule,
    StackModule,
  ],
  providers: [],
  exports: [],
  controllers: [],
})
export default class CoreModule {}
