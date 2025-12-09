// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import ProjectController from './controller/project.controller';
import { ClientProxyModule } from '../proxy/proxy.module';
import ProjectMemberController from './controller/project.member.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [],
  controllers: [ProjectController, ProjectMemberController],
  providers: [],
})
export default class ProjectModule {}
