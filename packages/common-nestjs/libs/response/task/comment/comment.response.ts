import {
  createErrorResponse,
  createResponse,
  createServerExceptionResponse,
} from '../../common';

export const commentResponse = {
  create: {
    200: createResponse({
      statusCode: 200,
      message: '댓글 생성 성공',
      data: {
        projectUid: '123e4567-e89b-12d3-a456-426614174000',
        commentList: [
          {
            commentId: 1,
            createrUid: '123e4567-e89b-12d3-a456-426614174000',
            createrName: '홍길동',
            detail: '댓글 내용',
            createdDate: '2025-01-01 12:00:00',
            mentionUserList: [
              {
                mentionUserUid: '123e4567-e89b-12d3-a456-426614174000',
                mentionUserName: '홍길동',
              },
            ],
          },
        ],
      },
    }),
    400: createErrorResponse({
      statusCode: 400,
      message: '업무 또는 이슈 id를 입력해야 합니다.',
      error: 'BAD REQUEST',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트 or 멤버 or 업무 or 이슈를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
  getList: {
    200: createResponse({
      statusCode: 200,
      message: '댓글 목록 조회 성공',
      data: {
        projectUid: '123e4567-e89b-12d3-a456-426614174000',
        commentList: [
          {
            commentId: 1,
            createrUid: '123e4567-e89b-12d3-a456-426614174000',
            createrName: '홍길동',
            detail: '댓글 내용',
            createdDate: '2025-01-01 12:00:00',
            mentionUserList: [
              {
                mentionUserUid: '123e4567-e89b-12d3-a456-426614174000',
                mentionUserName: '홍길동',
              },
            ],
          },
        ],
      },
    }),
    400: createErrorResponse({
      statusCode: 400,
      message: '업무 또는 이슈 id를 입력해야 합니다.',
      error: 'BAD REQUEST',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트 or 멤버 or 업무 or 이슈를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
};
