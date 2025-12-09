import {
  createErrorResponse,
  createResponse,
  createServerExceptionResponse,
} from '../../common';

export const wbsResponse = {
  findAll: {
    200: createResponse({
      statusCode: 200,
      message: 'WBS 전체 리스트 조회 성공',
      data: [
        {
          wbsId: 1,
          title: '기본 WBS',
          projectUid: '123e4567-e89b-12d3-a456-426614174000',
          createrUid: '123e4567-e89b-12d3-a456-426614174000',
          createdDate: '2025-01-01 12:00:00',
        },
      ],
    }),
    500: createServerExceptionResponse(),
  },
  findProjectWbsAll: {
    200: createResponse({
      statusCode: 200,
      message: '프로젝트 WBS 리스트 조회 성공',
      data: [
        {
          wbsId: 1,
          title: '기본 WBS',
          projectUid: '123e4567-e89b-12d3-a456-426614174000',
          createrUid: '123e4567-e89b-12d3-a456-426614174000',
          createdDate: '2025-01-01 12:00:00',
        },
      ],
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
  create: {
    200: createResponse({
      statusCode: 200,
      message: 'WBS 생성 성공',
      data: {
        projectUid: '123e4567-e89b-12d3-a456-426614174000',
        wbsId: 1,
        title: '기본 WBS',
        createrUid: '123e4567-e89b-12d3-a456-426614174000',
        createrName: '홍길동',
        createdDate: '2025-01-01 12:00:00',
      },
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '권한이 없습니다.',
      error: 'FORBIDDEN',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트 or 멤버 or 템플릿을 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
  changeName: {
    200: createResponse({
      statusCode: 200,
      message: 'WBS 이름 수정 성공',
      data: {
        projectUid: '123e4567-e89b-12d3-a456-426614174000',
        wbsId: 1,
        title: '수정된 WBS 제목',
      },
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '권한이 없습니다.',
      error: 'FORBIDDEN',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트 or 멤버 or WBS를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
  get: {
    200: createResponse({
      statusCode: 200,
      message: 'WBS 조회 성공',
      data: {
        projectUid: '123e4567-e89b-12d3-a456-426614174000',
        wbsId: 1,
        title: '기본 WBS',
        wbs: [
          {
            ticketId: 1,
            contentId: 1,
            title: '업무 제목',
            order: 1,
            part: '기획',
            division: '개발',
            startDate: '2025-01-01',
            endDate: '2025-01-31',
            workerUid: '123e4567-e89b-12d3-a456-426614174000',
            workerName: '홍길동',
            status: 'WAIT',
          },
        ],
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트 멤버가 아니거나 WBS를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
  update: {
    200: createResponse({
      statusCode: 200,
      message: 'WBS 수정 성공',
      data: {
        projectUid: '123e4567-e89b-12d3-a456-426614174000',
        wbsId: 1,
        title: '기본 WBS',
        wbs: [
          {
            ticketId: 1,
            contentId: 1,
            title: '수정된 업무 제목',
            order: 1,
            part: '기획',
            division: '개발',
            startDate: '2025-01-01',
            endDate: '2025-01-31',
            workerUid: '123e4567-e89b-12d3-a456-426614174000',
            workerName: '홍길동',
            status: 'WAIT',
          },
        ],
      },
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '권한이 없습니다.',
      error: 'FORBIDDEN',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트 or 멤버 or WBS를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
};
