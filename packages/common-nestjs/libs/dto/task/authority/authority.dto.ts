import { ApiProperty } from '@nestjs/swagger';
import { AuthorityLevelEnum } from '../../../enum/authority/authority.level.enum';
import { AuthorityStepEnum } from '../../../enum/authority/authority.step.enum';
import { AuthorityTypeEnum } from '../../../enum/authority/authority.type.enum';
import { ResponseDto } from '../../../types';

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
    example: true,
    description: '템플릿 사용 여부',
  })
  isTemplate: boolean;
}

export class AuthorityResponseDto {
  @ApiProperty({
    type: AuthorityDto,
    description: '권한 응답 데이터',
  })
  data: AuthorityDto;
}

export class AuthorityListResponseDto extends ResponseDto {
  @ApiProperty({
    type: AuthorityDto,
    isArray: true,
    description: '권한 목록',
  })
  data: AuthorityDto[];
}
