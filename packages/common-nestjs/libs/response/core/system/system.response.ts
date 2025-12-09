import {
  createErrorResponse,
  createResponse,
  createServerExceptionResponse,
} from '../../common';

export const SystemResponse = {
  findUserTheme: {
    200: createResponse({
      statusCode: 200,
      message: '테마 조회 성공',
      data: {
        settingId: 4,
        userId: 30,
        theme: '라이트모드',
        fontSize: '보통',
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '사용자의 테마 정보가 존재하지 않습니다.',
      error: 'NOT FOUND',
    }),
  },
  updateUserTheme: {
    200: createResponse({
      statusCode: 200,
      message: '테마 수정 성공',
      data: {
        settingId: 4,
        userId: 30,
        theme: '라이트모드',
        fontSize: '보통',
      },
    }),
    400: createErrorResponse({
      statusCode: 400,
      message:
        '요청의 설정 ID가 사용자 설정과 일치하지 않습니다. | 테마 타입은 기기맞춤, 다크모드, 라이트모드로 입력해야 합니다. | 글자 크기는  보통, 크게, 더 크게로 입력해야 합니다.',
      error: 'BAD REQUEST',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '사용자의 테마 정보가 존재하지 않습니다.',
      error: 'NOT FOUND',
    }),
  },
  findUserAlarm: {
    200: createResponse({
      statusCode: 200,
      message: '푸시알림 조회 성공',
      data: {
        settingId: 4,
        userId: 30,
        chat: true,
        requestSent: true,
        requestReceived: true,
        recommendedProject: true,
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '사용자의 알림 정보가 존재하지 않습니다.',
      error: 'NOT FOUND',
    }),
  },
  updateUserAlarm: {
    200: createResponse({
      statusCode: 200,
      message: '푸시알림 수정 성공',
      data: {
        settingId: 4,
        userId: 30,
        chat: true,
        requestSent: false,
        requestReceived: true,
        recommendedProject: false,
      },
    }),
    400: createErrorResponse({
      statusCode: 400,
      message: '요청의 설정 ID가 사용자 설정과 일치하지 않습니다.',
      error: 'BAD REQUEST',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '사용자의 알림 설정 정보가 존재하지 않습니다.',
      error: 'NOT FOUND',
    }),
  },
  findUserLanguage: {
    200: createResponse({
      statusCode: 200,
      message: '언어 조회 성공',
      data: {
        settingId: 4,
        userId: 30,
        language: '한국어',
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '사용자의 언어 정보가 존재하지 않습니다.',
      error: 'NOT FOUND',
    }),
  },
  updateUserLanguage: {
    200: createResponse({
      statusCode: 200,
      message: '언어 변경 성공',
      data: {
        userId: 30,
        language: 'ko',
      },
    }),
    400: createErrorResponse({
      statusCode: 400,
      message: '언어는 한국어, 영어 선택이 가능합니다.',
      error: 'BAD REQUEST',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '사용자의 언어 정보가 존재하지 않습니다.',
      error: 'NOT FOUND',
    }),
  },
  findFaqList: {
    200: createResponse({
      statusCode: 200,
      message: 'FAQ 조회 성공',
      data: [
        {
          faqId: 1,
          question: '프로젝트 등록 방법',
          answer: '프로젝트 등록 방법은 ~.',
        },
        {
          faqId: 2,
          question: '엔지니어 검색 방법',
          answer: '엔지니어 검색 방법은 ~.',
        },
        {
          faqId: 3,
          question: '원하지 않는 사람한테 채팅이 옵니다.',
          answer:
            '채팅방 우측에 메뉴를 클릭하신 뒤, 대화 상대 차단을 하시면 됩니다.',
        },
        {
          faqId: 4,
          question: '주소지 변경을 하고 싶습니다.',
          answer: '주소지 변경은 ~.',
        },
      ],
    }),
  },
};
