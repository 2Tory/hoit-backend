import { ApiProperty } from '@nestjs/swagger';

export class ProjectMemberCreateRequestDto {
  @ApiProperty({
    description: '프로젝트 UID',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: true,
  })
  projectUid: string;

  @ApiProperty({
    description: 'WBS에 가입되어 있는 사용자만 추가 가능',
    type: String,
    example: 'hello-world@naver.com',
    required: true,
  })
  email: string;
}