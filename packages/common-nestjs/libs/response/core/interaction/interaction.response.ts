import {
  createErrorResponse,
  createMessageResponse,
  createResponse,
  createServerExceptionResponse,
} from '../../common';

export const InteractionResponse = {
  likeProject: {
    200: createMessageResponse({
      statusCode: 200,
      message: '프로젝트 관심 등록 완료',
    }),
    201: createMessageResponse({
      statusCode: 201,
      message: '프로젝트 관심 등록 취소 완료',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '존재하지 않는 프로젝트입니다.',
      error: 'NOT FOUND',
    }),
    409: createErrorResponse({
      statusCode: 409,
      message: '해당 프로젝트는 차단되어 있어 관심 등록할 수 없습니다.',
      error: 'BAD REQUEST',
    }),
    500: createServerExceptionResponse(),
  },

  blockProject: {
    200: createMessageResponse({
      statusCode: 200,
      message: '프로젝트 차단 등록 완료',
    }),
    201: createMessageResponse({
      statusCode: 201,
      message: '프로젝트 차단 등록 취소 완료',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '존재하지 않는 프로젝트입니다.',
      error: 'NOT FOUND',
    }),
    409: createErrorResponse({
      statusCode: 409,
      message: '해당 프로젝트는 관심 등록되어 있어 차단할 수 없습니다.',
      error: 'BAD REQUEST',
    }),
    500: createServerExceptionResponse(),
  },

  reportProject: {
    200: createResponse({
      statusCode: 200,
      message: '프로젝트 신고 등록 성공',
      data: {
        reported: true,
        projectId: 1,
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '존재하지 않는 프로젝트입니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },

  likeProfile: {
    200: createMessageResponse({
      statusCode: 200,
      message: '프로필 관심 등록 완료',
    }),
    201: createMessageResponse({
      statusCode: 201,
      message: '프로필 관심 등록 취소 완료',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로필이 존재하지 않습니다.',
      error: 'NOT FOUND',
    }),
    409: createErrorResponse({
      statusCode: 409,
      message: '해당 프로필은 차단되어 있어 관심 등록할 수 없습니다.',
      error: 'BAD REQUEST',
    }),
    500: createServerExceptionResponse(),
  },

  blockProfile: {
    200: createMessageResponse({
      statusCode: 200,
      message: 'Engineer 프로필 차단 등록 완료',
    }),
    201: createMessageResponse({
      statusCode: 201,
      message: 'Engineer 프로필 차단 등록 취소 완료',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로필이 존재하지 않습니다.',
      error: 'NOT FOUND',
    }),
    409: createErrorResponse({
      statusCode: 409,
      message: '해당 프로필은 관심 등록되어 있어 차단할 수 없습니다.',
      error: 'BAD REQUEST',
    }),
    500: createServerExceptionResponse(),
  },

  reportProfile: {
    200: createResponse({
      statusCode: 200,
      message: 'Engineer 프로필 신고 등록 성공',
      data: {
        reported: true,
        profileId: 1,
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '존재하지 않는 프로필입니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
};
