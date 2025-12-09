import { ProjectMemberRole } from '../../../enum/project/project.role.enum';
import { ProjectMemberSpot } from '../../../enum/project/project.spot.enum';
import { ProjectStatus } from '../../../enum/project/project.status.enum';

export class ProjectInternalResponseDto {
  projectUid: string;
  memberUid: string;
  title: string;
  detail: string;
  startDate: Date;
  endDate: Date;
  status: ProjectStatus;
  part: string;
  role: ProjectMemberRole;
  spot: ProjectMemberSpot;
}
