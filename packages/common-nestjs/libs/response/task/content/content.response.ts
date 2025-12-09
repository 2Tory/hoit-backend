import {
  createErrorResponse,
  createResponse,
  createServerExceptionResponse,
} from '../../common';

export const contentResponse = {
  createData: {
    200: createResponse({
      statusCode: 200,
      message: '업무 생성 데이터 조회 성공',
      data: {
        data: {
          projectUid: '123e4567-e89b-12d3-a456-426614174000',
          wbsList: [
            {
              wbsId: 1,
              partList: [
                {
                  part: '기획',
                  divisionList: [
                    {
                      division: '개발',
                    },
                  ],
                },
              ],
            },
          ],
        },
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트 or 멤버를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
  taskCreate: {
    200: createResponse({
      statusCode: 200,
      message: '업무 생성 성공',
      data: {
        projectUid: '123e4567-e89b-12d3-a456-426614174000',
        wbsId: 1,
        part: '기획',
        division: '개발',
        title: '제목',
        detail: '내용',
        startDate: '2025-01-01',
        endDate: '2025-01-01',
        workerUid: '123e4567-e89b-12d3-a456-426614174000',
        workerName: '작업자',
        priority: 'Low',
        level: 'Hard',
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
  taskUpdate: {
    200: createResponse({
      statusCode: 200,
      message: '업무 수정 성공',
      data: {
        projectUid: '123e4567-e89b-12d3-a456-426614174000',
        part: 1,
        division: 1,
        ticketId: 1,
        title: '제목',
        detail: '내용',
        startDate: '2025-01-01',
        endDate: '2025-01-01',
        workerUid: '123e4567-e89b-12d3-a456-426614174000',
        workerName: '작업자',
        priority: 'Low',
        level: 'Hard',
        status: 'Wait',
        delayReason: '클라이언트 확인 지연',
      },
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '권한이 없습니다.',
      error: 'FORBIDDEN',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트 or 멤버 or 티켓 or WBS를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
  taskGetOne: {
    200: createResponse({
      statusCode: 200,
      message: '업무 조회 성공',
      data: {
        projectUid: '123e4567-e89b-12d3-a456-426614174000',
        data: {
          ticketId: 1,
          part: 'Part',
          division: 'Division',
          title: '업무 제목',
          detail: '업무 내용',
          startDate: '2025-01-01',
          endDate: '2025-01-01',
          status: 'Wait',
          priority: 'Low',
          level: 'Hard',
          workerUid: '123e4567-e89b-12d3-a456-426614174000',
          workerName: '홍길동',
          memberList: [
            {
              memberUid: '123e4567-e89b-12d3-a456-426614174000',
              name: '홍길동',
              profileImage: 'https://example.com/profile.jpg',
              partId: 1,
              part: '파트',
              role: '팀장',
              spot: '스포트',
              colorCode: '#000000',
            },
          ],
          issueList: [
            {
              issueId: 1,
              title: '이슈 제목',
              workerUid: '123e4567-e89b-12d3-a456-426614174000',
              workerName: '홍길동',
              status: 'Wait',
            },
          ],
          taskHistory: [
            {
              createrUid: '123e4567-e89b-12d3-a456-426614174000',
              createrName: '홍길동',
              status: '생성',
              order: 1,
              delayReason: '클라이언트 확인 지연',
              detail: '업무 상태 변경',
              createdDate: '2025-01-01 12:00:00',
            },
          ],
          partList: [
            {
              part: 'Part',
              divisionList: [
                {
                  division: 'Division',
                },
              ],
            },
          ],
        },
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트 or 멤버 or 업무를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
  issueCreate: {
    200: createResponse({
      statusCode: 200,
      message: '이슈 생성 성공',
      data: {
        projectUid: '123e4567-e89b-12d3-a456-426614174000',
        wbsId: 1,
        ticketId: 1,
        title: '제목',
        detail: '내용',
        workerUid: '123e4567-e89b-12d3-a456-426614174000',
        workerName: '담당자',
        priority: 'Low',
        level: 'Hard',
        mentionUserUids: ['123e4567-e89b-12d3-a456-426614174000'],
      },
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '권한이 없습니다.',
      error: 'FORBIDDEN',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트 or 멤버 or 이슈 or WBS를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
  issueUpdate: {
    200: createResponse({
      statusCode: 200,
      message: '이슈 수정 성공',
      data: {
        projectUid: '123e4567-e89b-12d3-a456-426614174000',
        data: {
          issueId: 1,
          ticketId: 1,
          ticketTitle: '이슈 발생 업무 제목',
          title: '이슈 제목',
          detail: '이슈 내용',
          status: 'Wait',
          priority: 'Low',
          level: 'Hard',
          workerUid: '123e4567-e89b-12d3-a456-426614174000',
          workerName: '홍길동',
          memberList: [
            {
              memberUid: '123e4567-e89b-12d3-a456-426614174000',
              name: '홍길동',
              profileImage: 'https://example.com/profile.jpg',
              partId: 1,
              part: '파트',
              role: '팀장',
              spot: '스포트',
              colorCode: '#000000',
            },
          ],
          mentionUserList: [
            {
              mentionUserUid: '123e4567-e89b-12d3-a456-426614174000',
              mentionUserName: '홍길동',
            },
          ],
          issueHistory: [
            {
              createrUid: '123e4567-e89b-12d3-a456-426614174000',
              createrName: '홍길동',
              status: '생성',
              order: 1,
              detail: '업무 상태 변경',
              createdDate: '2025-01-01 12:00:00',
            },
          ],
        },
      },
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '권한이 없습니다.',
      error: 'FORBIDDEN',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트 or 멤버 or 이슈를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
  issueGetOne: {
    200: createResponse({
      statusCode: 200,
      message: '이슈 조회 성공',
      data: {
        projectUid: '123e4567-e89b-12d3-a456-426614174000',
        data: {
          issueId: 1,
          ticketId: 1,
          ticketTitle: '이슈 발생 업무 제목',
          title: '이슈 제목',
          detail: '이슈 내용',
          status: 'Wait',
          priority: 'Low',
          level: 'Hard',
          workerUid: '123e4567-e89b-12d3-a456-426614174000',
          workerName: '홍길동',
          memberList: [
            {
              memberUid: '123e4567-e89b-12d3-a456-426614174000',
              name: '홍길동',
              profileImage: 'https://example.com/profile.jpg',
              partId: 1,
              part: '파트',
              role: '팀장',
              spot: '스포트',
              colorCode: '#000000',
            },
          ],
          mentionUserList: [
            {
              mentionUserUid: '123e4567-e89b-12d3-a456-426614174000',
              mentionUserName: '홍길동',
            },
          ],
          issueHistory: [
            {
              createrUid: '123e4567-e89b-12d3-a456-426614174000',
              createrName: '홍길동',
              status: '생성',
              order: 1,
              detail: '업무 상태 변경',
              createdDate: '2025-01-01 12:00:00',
            },
          ],
        },
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트 or 멤버 or 이슈를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
  getList: {
    200: createResponse({
      statusCode: 200,
      message: '업무, 이슈 목록 조회 성공',
      data: {
        projectUid: '123e4567-e89b-12d3-a456-426614174000',
        taskList: [
          {
            taskId: 1,
            title: '업무명',
            part: 'part',
            division: 'division',
            content: '업무 내용',
            workerName: '담당자',
            workerProfileImage: 'https://example.com/profile.jpg',
            endDate: '2025-01-01',
            level: 'Hard',
            priority: 'Low',
            status: 'Wait',
            createdDate: '2025-01-01 12:00:00',
          },
        ],
        issueList: [
          {
            issueId: 1,
            title: '이슈명',
            issueTitle: '이슈명',
            part: 'part',
            division: 'division',
            content: '이슈 내용',
            workerName: '담당자',
            workerProfileImage: 'https://example.com/profile.jpg',
            level: 'Hard',
            priority: 'Low',
            status: 'Wait',
            createdDate: '2025-01-01 12:00:00',
          },
        ],
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로젝트 or 멤버를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
};
