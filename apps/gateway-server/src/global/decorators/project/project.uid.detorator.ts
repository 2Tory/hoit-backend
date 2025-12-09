// Nest Imports
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const ProjectUid = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request.projectUid;
  },
);
