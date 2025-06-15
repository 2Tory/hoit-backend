import { ProjectMemberRole } from '../../../enum/project/project.role.enum';
import { ProjectMemberSpot } from '../../../enum/project/project.spot.enum';

export class ProjectMemberListInternalResponseDto {
  memberUid: string;
  name: string;
  profileImage: string;
  partId: number;
  part: string;
  spot: ProjectMemberSpot;
  role: ProjectMemberRole;
  colorCode: string;
}
