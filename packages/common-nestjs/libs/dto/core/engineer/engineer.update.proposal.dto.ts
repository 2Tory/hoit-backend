// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Enum Imports
import { ProposalStatus } from '../../../enum/engineer/engineer-proposal.status.enum';

// ** Pipe Imports
import { IsEnum, IsNotEmpty, IsNumber } from 'class-validator';

export class RequestUpdateProposalDto {
  @ApiProperty({ example: 1, description: '프로젝트 참여 제안 Id' })
  @IsNumber()
  @IsNotEmpty()
  engineerProposalId: number;

  @ApiProperty({
    example: ProposalStatus.ACCEPTED,
    description: '프로젝트 참여 제안 진행 상태',
    enum: ProposalStatus,
  })
  @IsEnum(ProposalStatus)
  @IsNotEmpty()
  proposalStatus: ProposalStatus;
}
