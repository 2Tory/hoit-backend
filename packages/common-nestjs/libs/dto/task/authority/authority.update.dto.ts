import { ApiProperty } from '@nestjs/swagger';
import { AuthorityLevelEnum } from '../../../enum/authority/authority.level.enum';

export class AuthorityUpdateRequestDto {
  @ApiProperty({
    example: '12345',
    description: 'authority ID',
  })
  authorityId: number;

  @ApiProperty({
    example: AuthorityLevelEnum.ALLOW,
    description: '권한 레벨',
    enum: AuthorityLevelEnum,
  })
  level: AuthorityLevelEnum;
}