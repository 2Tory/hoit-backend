import { ApiProperty } from '@nestjs/swagger';
import { AuthorityLevelEnum } from '../../../enum/authority/authority.level.enum';
import { AuthorityStepEnum } from '../../../enum/authority/authority.step.enum';
import { AuthorityTypeEnum } from '../../../enum/authority/authority.type.enum';

export class AuthorityDto {
  @ApiProperty({
    example: 1,
    description: '권한 ID',
  })
  authorityId: number;

  @ApiProperty({
    example: 'project-12345',
    description: '프로젝트 UID',
  })
  projectUid: string;

  @ApiProperty({
    example: 'READ',
    enum: AuthorityStepEnum,
    description: '권한 단계',
  })
  step: AuthorityStepEnum;

  @ApiProperty({
    example: 'USER',
    enum: AuthorityTypeEnum,
    description: '권한 종류',
  })
  type: AuthorityTypeEnum;

  @ApiProperty({
    example: 'ADMIN',
    enum: AuthorityLevelEnum,
    description: '권한 레벨',
  })
  level: AuthorityLevelEnum;
}

export class AuthorityResponseDto {
  @ApiProperty({
    type: AuthorityDto,
    description: '권한 응답 데이터',
  })
  data: AuthorityDto;
}
