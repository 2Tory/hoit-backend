import {
  createErrorResponse,
  createMessageResponse,
  createResponse,
  createServerExceptionResponse,
} from '../../common';

export const ProjectResponses = {
  save: {
    200: createResponse({
      statusCode: 200,
      message: '프로젝트 저장 성공',
      data: {
        projectUid: '1ad5c6f0-a655-480f-b0af-9ff0a3b0261b',
        title: '프로젝트 제목',
        detail: '현재 프로젝트는 ~',
        form: '신규',
        recruitmentPeriod: '2025-06-30',
        progressPeriod: '1개월 미만',
        education: '무관',
        personalHistory: '무관',
        location: '대한민국 서울특별시',
        status: 'RECRUIT',
        userId: {
          userId: 8,
        },
        startDate: null,
        endDate: null,
        createdDate: '2025-07-26T22:21:31.337Z',
        modifiedDate: '2025-07-26T22:21:31.337Z',
        projectId: 16,
        deletedDate: null,
        isDeleted: 0,
      },
    }),
    500: createServerExceptionResponse(),
  },

  update: {
    200: createResponse({
      statusCode: 200,
      message: '프로젝트 수정 성공',
      data: {
        projectId: 1,
        title: '프로젝트 제목',
        detail: '프로젝트 소개',
        form: '신규',
        recruitmentPeriod: '2025-10-10T00:00:00.000Z',
        progressPeriod: '1개월 미만',
        startDate: '2025-01-01T00:00:00.000Z',
        endDate: '2025-12-31T00:00:00.000Z',
        education: '무관',
        personalHistory: '무관',
        location: '대한민국 서울특별시',
        stacks: [
          {
            stackId: 1,
            stack: 'React',
          },
        ],
        parts: [
          { part: '프론트엔드', personnel: 2 },
          { part: '백엔드', personnel: 1 },
        ],
        tags: ['주식', '부동산', '대학'],
        competencies: ['커뮤니케이션', '재사용 가능한 코드'],
      },
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '프로젝트를 수정할 권한이 없습니다.',
      error: 'BAD REQUEST',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트가 존재하지 않습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },

  delete: {
    200: createMessageResponse({
      statusCode: 200,
      message: '프로젝트 삭제 성공',
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '프로젝트를 삭제할 권한이 없습니다.',
      error: 'BAD REQUEST',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트가 존재하지 않습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },

  deleteSearchKeyword: {
    200: createMessageResponse({
      statusCode: 200,
      message: '프로젝트 최근 검색어 조회 삭제 성공',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '검색어를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
};
