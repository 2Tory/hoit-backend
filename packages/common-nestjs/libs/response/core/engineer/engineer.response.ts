import { ProposalStatus } from '../../../enum/engineer/engineer-proposal.status.enum';
import {
  createErrorResponse,
  createResponse,
  createServerExceptionResponse,
} from '../../common';

export const EngineerResponse = {
  proposal: {
    200: createResponse({
      statusCode: 200,
      message: '프로젝트 참여 제안 요청 성공',
      data: {
        projectId: 1,
        parts: [
          {
            engineerProposalId: 10,
            partId: 2,
            part: '백엔드',
            status: ProposalStatus.PROPOSED,
            message: '제안 완료',
          },
          {
            engineerProposalId: 11,
            partId: 3,
            part: '프론트',
            status: ProposalStatus.PROPOSED,
            message: '이미 제안한 파트',
          },
        ],
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '해당 엔지니어 정보를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },

  updateProposal: {
    200: createResponse({
      statusCode: 200,
      message: '프로젝트 참여 제안 상태 변경 성공',
      data: {
        engineerProposalId: 1,
        partId: 2,
        part: '프론트',
        status: '수락',
      },
    }),
    400: createErrorResponse({
      statusCode: 400,
      message: '제안 상태(PROPOSED)로 변경할 수 없습니다.',
      error: 'BAD REQUEST',
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '해당 상태로 변경할 권한이 없습니다.',
      error: 'BAD REQUEST',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '해당 제안을 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },

  support: {
    200: createResponse({
      statusCode: 200,
      message: '프로젝트 참여 지원 요청 성공',
      data: {
        projectId: 1,
        parts: [
          {
            engineerSupportId: 1,
            partId: 2,
            part: '프론트',
            status: '요청',
            message: '지원 완료',
          },
        ],
      },
    }),
    500: createServerExceptionResponse(),
  },

  updateSupport: {
    200: createResponse({
      statusCode: 200,
      message: '프로젝트 참여 지원 상태 변경 성공',
      data: {
        engineerSupportId: 1,
        partId: 2,
        part: '프론트',
        status: '승인',
        support: '확정자',
      },
    }),
    400: createErrorResponse({
      statusCode: 400,
      message: '유효하지 않은 상태입니다.',
      error: 'BAD REQUEST',
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '해당 상태로 변경할 권한이 없습니다.',
      error: 'BAD REQUEST',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '해당 지원 정보를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
};
