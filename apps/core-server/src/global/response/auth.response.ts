import {
  createErrorResponse,
  createMessageResponse,
  createResponse,
} from './common';

export const AuthResponse = {
  login: {
    200: createResponse({
      data: {
        token: {
          accessToken:
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwiZW1haWwiOiJhZG1pbiIsImlhdCI6MTcxNzgzMzA2NywiZXhwIjoxNzE3ODM2NjY3fQ.6YSBAge3huOgf1C45A-yx6ir9kxcd-hVpfXM-4YULRU',
          refreshToken:
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwiZW1haWwiOiJhZG1pbiIsImlhdCI6MTcxNzgzMzA2NywiZXhwIjoxNzE4NDM3ODY3fQ.BKnJ1ObkUrZWI2Tt7F9a6b_Xzva249L5HlviUWH9jOQ',
        },
        user: {
          userId: 1,
          email: 'admin',
        },
      },
      statusCode: 200,
      message: 'Login Successed',
    }),
    400: createErrorResponse({
      statusCode: 400,
      message: '비밀번호가 맞지 않습니다.',
      error: 'BAD REQUEST',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '유저를 찾을 수 없습니다.',
      error: 'NOT FOUND',
    }),
  },
  signUp: {
    200: createMessageResponse({
      statusCode: 200,
      message: '회원가입 성공 했습니다.',
    }),
    400: createErrorResponse({
      statusCode: 400,
      message: '이미 존재하는 이메일입니다.',
      error: 'BAD REQUEST',
    }),
  },
  reissueToken: {
    200: createResponse({
      data: {
        accessToken:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNjk1NTcxMjM2LCJleHAiOjE2OTU1NzQ4MzZ9.IAu_paMVmVSrPtNPfi4lNTUw9kIHBWEo8If9WbCxcBY',
      },
      statusCode: 200,
      message: '토큰을 재발급합니다.',
    }),
  },
};
