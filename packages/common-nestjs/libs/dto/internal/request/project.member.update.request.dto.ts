import { ApiProperty } from '@nestjs/swagger';
import { ProjectMemberRole } from '../../../enum/project/project.role.enum';

export class ProjectMemberUpdateRequestDto {
  @ApiProperty({
    example: '299',
    description: '프로젝트 멤버 ID',
    required: true,
  })
  projectMemberId: number;

  @ApiProperty({
    example: '[생성자, 리더, 멤버]',
    description: '프로젝트 멤버 역할',
    required: true,
    enum: ProjectMemberRole,
  })
  role: ProjectMemberRole;

  @ApiProperty({
    example: 'PM',
    description: '프로젝트 멤버 파트',
    required: true,
  })
  part: string;

  @ApiProperty({
    example: '#FF5733',
    description: '프로젝트 멤버 색상 코드 (HEX)',
    required: true,
  })
  colorCode: string;
}