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
    example: false,
    description: '템플릿 여부',
    required: false,
    default: false,
  })
  isTemplate: boolean;

  @ApiProperty({
    description: 'isTemplate=false일 때 여러 항목을 한 번에 저장하기 위한 배열',
    required: false,
    isArray: true,
    example: [
      {
        step: AuthorityStepEnum.CREATE,
        type: AuthorityTypeEnum.TASK_CREATE,
        level: AuthorityLevelEnum.ALLOW,
      },
      {
        step: AuthorityStepEnum.CREATE,
        type: AuthorityTypeEnum.TASK_EDIT,
        level: AuthorityLevelEnum.DENY,
      },
      {
        step: AuthorityStepEnum.ASSIGN,
        type: AuthorityTypeEnum.WORKER_ASSIGN,
        level: AuthorityLevelEnum.DENY,
      },
      {
        step: AuthorityStepEnum.ASSIGN,
        type: AuthorityTypeEnum.TASK_RES,
        level: AuthorityLevelEnum.OWN_ALLOW,
      },
      {
        step: AuthorityStepEnum.ASSIGN,
        type: AuthorityTypeEnum.REASSIGN_REQ,
        level: AuthorityLevelEnum.OWN_ALLOW,
      },
      {
        step: AuthorityStepEnum.ASSIGN,
        type: AuthorityTypeEnum.REASSIGN,
        level: AuthorityLevelEnum.DENY,
      },
      {
        step: AuthorityStepEnum.PROGRESS,
        type: AuthorityTypeEnum.WORK_EDIT,
        level: AuthorityLevelEnum.OWN_ALLOW,
      },
      {
        step: AuthorityStepEnum.PROGRESS,
        type: AuthorityTypeEnum.STATUS_CHANGE,
        level: AuthorityLevelEnum.OWN_ALLOW,
      },
      {
        step: AuthorityStepEnum.COMPLETE,
        type: AuthorityTypeEnum.COMPLETE_CONFIRM_REQ,
        level: AuthorityLevelEnum.OWN_ALLOW,
      },
      {
        step: AuthorityStepEnum.COMPLETE,
        type: AuthorityTypeEnum.COMPLETE_CONFIRM,
        level: AuthorityLevelEnum.DENY,
      },
    ],
  })
  items?: Array<{
    step: AuthorityStepEnum;
    type: AuthorityTypeEnum;
    level: AuthorityLevelEnum;
  }>;
}
