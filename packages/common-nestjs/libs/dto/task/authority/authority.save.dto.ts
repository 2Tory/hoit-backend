import { ApiProperty } from '@nestjs/swagger';
import { AuthorityLevelEnum } from '../../../enum/authority/authority.level.enum';
import { AuthorityStepEnum } from '../../../enum/authority/authority.step.enum';
import { AuthorityTypeEnum } from '../../../enum/authority/authority.type.enum';

export class AuthoritySaveRequestDto {
  @ApiProperty({
    example: 'project-12345',
    description: '프로젝트 UID',
  })
  projectUid: string;

  @ApiProperty({
    example: AuthorityStepEnum.CREATE,
    enum: AuthorityStepEnum,
    description: '권한 단계',
  })
  step: AuthorityStepEnum;

  @ApiProperty({
    example: AuthorityTypeEnum.TASK_CREATE,
    enum: AuthorityTypeEnum,
    description: '권한 종류',
  })
  type: AuthorityTypeEnum;

  @ApiProperty({
    example: AuthorityLevelEnum.ALLOW,
    enum: AuthorityLevelEnum,
    description: '권한 레벨',
  })
  level: AuthorityLevelEnum;

  @ApiProperty({
    example: false,
    description: '템플릿 여부',
    required: false,
    default: false,
  })
  isTemplate: boolean;
}
