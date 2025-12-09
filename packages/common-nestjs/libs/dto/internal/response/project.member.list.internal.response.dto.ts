import { ApiProperty } from '@nestjs/swagger';
import { ProjectMemberRole } from '../../../enum/project/project.role.enum';
import { ProjectMemberSpot } from '../../../enum/project/project.spot.enum';
import { ResponseDto } from '../../../types';

export class ProjectMemberListInternalResponseDto {
  @ApiProperty({
    example: 1,
    description: '프로젝트 멤버 ID',
  })
  projectMemberId: number;

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: '프로젝트 멤버 UID',
  })
  projectMemberUid: string;

  @ApiProperty({
    example: '홍길동',
    description: '프로젝트 멤버 이름',
  })
  projectMemberName: string;

  @ApiProperty({
    example: ProjectMemberSpot.ENGINEER,
    enum: ProjectMemberSpot,
    description: '직위 (메이커, 엔지니어)',
  })
  spot: ProjectMemberSpot;

  @ApiProperty({
    example: ProjectMemberRole.LEADER,
    enum: ProjectMemberRole,
    description: '직책 (생성자, 리더, 멤버)',
  })
  role: ProjectMemberRole;

  @ApiProperty({
    example: '프론트엔드',
    description: '파트',
    nullable: true,
  })
  part: string | null;

  @ApiProperty({
    example: '#FF5733',
    description: '멤버 색상 코드 (HEX)',
  })
  colorCode: string;
}

export class ProjectMemberListResponseDto extends ResponseDto {
  @ApiProperty({
    type: ProjectMemberListInternalResponseDto,
    isArray: true,
    description: '프로젝트 멤버 리스트',
  })
  data: ProjectMemberListInternalResponseDto[];
}
