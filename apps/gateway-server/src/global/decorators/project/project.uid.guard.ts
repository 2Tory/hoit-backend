import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { NotFoundException } from 'common-nestjs';
import { Request } from 'express';

@Injectable()
export class ProjectUidGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    const projectUid = request.header('X-Project-Uid');

    if (!projectUid) {
      throw new NotFoundException('X-Project-Uid header is required');
    }

    (request as any).projectUid = projectUid;

    return true;
  }
}
