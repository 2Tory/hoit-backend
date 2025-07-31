import {
  createErrorResponse,
  createResponse,
  createServerExceptionResponse,
} from '../common';

export const AuthResponse = {
  save: {
    200: createResponse({
      statusCode: 200,
      message: '회원가입 완료',
      data: {
        userUid: 'bc31f637-502a-4d94-83ee-d49acf66e871',
        rememberMe: false,
        conditions: true,
        course: true,
        name: '홍길동',
        phoneNumber: '01012345678',
        birth: '2025-01-01',
        profileImage: 'https://example.com/image.jpg',
        country: 'Republic of Korea, Seoul',
        gender: '남성',
        isPortfolio: true,
        isDeleted: 0,
        createdDate: '2025-07-19T00:35:16.011Z',
        modifiedDate: '2025-07-19T00:35:16.011Z',
        userId: 1,
        deletedDate: null,
      },
    }),
    409: createErrorResponse({
      fakeCode: 409,
      statusCode: 400,
      message: '이미 가입된 이메일입니다.',
      error: 'BAD REQUEST',
    }),
    500: createServerExceptionResponse(),
  },

  login: {
    200: createResponse({
      statusCode: 200,
      message: '로그인 성공',
      data: {
        email: 'mars@naver.com',
        userId: 1,
        token: {
          accessToken:
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjgsImVtYWlsIjoibWFyc0BuYXZlci5jb20iLCJpYXQiOjE3NTI5MTU5MzMsImV4cCI6MTc1MjkxOTUzM30.UYjQZWlDOtikUICKdu0YyPH4x1m6_A30YpKxXtn8HIs',
          refreshToken:
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjgsImVtYWlsIjoibWFyc0BuYXZlci5jb20iLCJpYXQiOjE3NTI5MTU5MzMsImV4cCI6MTc1MzUyMDczM30.5fVSZvMveBb5PoQj2EHEh7LDYMrTW96J3NFyVoz_KTg',
        },
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '존재하지 않는 이메일입니다.',
      error: 'NOT FOUND',
    }),
    401: createErrorResponse({
      statusCode: 401,
      message: '비밀번호가 올바르지 않습니다.',
      error: 'BAD REQUEST',
    }),
    500: createServerExceptionResponse(),
  },

  sendVerificationCode: {
    200: createResponse({
      statusCode: 200,
      message: '인증번호 발송 완료',
      data: {
        email: 'mars@naver.com',
      },
    }),
    400: createErrorResponse({
      statusCode: 400,
      message: '이미 인증번호가 발송되었습니다.',
      error: 'BAD REQUEST',
    }),
    500: createServerExceptionResponse(),
  },

  verifyCode: {
    200: createResponse({
      statusCode: 200,
      message: '인증 성공',
      data: {
        email: 'test@test.com',
      },
    }),
    400: createErrorResponse({
      statusCode: 400,
      message: '인증 코드가 존재하지 않거나 만료되었습니다.',
      error: 'BAD REQUEST',
    }),
    401: createErrorResponse({
      statusCode: 401,
      message: '인증 코드가 일치하지 않습니다.',
      error: 'BAD REQUEST',
    }),
    500: createServerExceptionResponse(),
  },

  updatePassword: {
    200: createResponse({
      statusCode: 200,
      message: '비밀번호 변경 성공',
      data: {
        email: 'mars@naver.com',
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '로컬 계정을 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
};
