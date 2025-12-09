import { ProjectMemberRole } from '../../../enum/project/project.role.enum';
import { ProjectMemberSpot } from '../../../enum/project/project.spot.enum';

export class ProjectMemberRoleInternalResponseDto {
  name: string;
  spot: ProjectMemberSpot;
  role: ProjectMemberRole;
}
