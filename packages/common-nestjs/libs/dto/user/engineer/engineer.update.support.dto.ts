// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Enum Imports
import { SupportRole } from '../../../enum/engineer/engineer-support.role.enum';
import { SupportStatus } from '../../../enum/engineer/engineer-support.status.enum';

// ** Pipe Imports
import { IsEnum, IsNumber } from 'class-validator';

export class RequestUpdateSupportDto {
  @ApiProperty({ example: 1, description: '프로젝트 참여 지원 Id' })
  @IsNumber()
  engineerSupportId: number;

  @ApiProperty({
    example: SupportRole.CONFIRM,
    description: '프로젝트 참여 지원 상태',
    enum: SupportRole,
  })
  @IsEnum(SupportRole)
  support: SupportRole;

  @ApiProperty({
    example: SupportStatus.APPROVE,
    description: '프로젝트 참여 진행 상태',
    enum: SupportStatus,
  })
  @IsEnum(SupportStatus)
  status: SupportStatus;
}
