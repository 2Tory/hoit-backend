import {
  createErrorResponse,
  createMessageResponse,
  createResponse,
} from '../../common';

export const UserResponse = {
  softDeleteUser: {
    200: createMessageResponse({
      statusCode: 200,
      message: '회원 탈퇴 성공',
    }),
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
  },
  validatePassword: {
    200: createMessageResponse({
      statusCode: 200,
      message: '비밀번호 ',
    }),
    400: createErrorResponse({
      statusCode: 400,
      message: '유저의 비밀번호가 일치하지 않습니다.',
      error: 'BAD REQUEST',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '계정 정보가 없습니다.',
      error: 'NOT FOUND',
    }),
  },
  updateUserInfo: {
    200: createResponse({
      statusCode: 200,
      message: '개인정보 수정 성공',
      data: {
        userId: 30,
        name: '이름',
        phoneNumber: '010-1111-222',
        birth: '2002-01-11',
        country: 'Republic of Korea, Seoul',
        gender: '남성',
      },
    }),
    400: createErrorResponse({
      statusCode: 400,
      message:
        '생년월일은 날짜 형식(YYYY-MM-DD)으로 작성해주세요. | 전화번호는 010-xxxx-xxxx 형식이어야 합니다.',
      error: 'BAD REQUEST',
    }),
  },
  findUserInfo: {
    200: createResponse({
      statusCode: 200,
      message: '개인정보 조회 성공',
      data: {
        email: 'naayeah1@gmail.com',
        name: '이름',
        phoneNumber: '010-1111-2222',
        birth: '2002-01-11',
        country: 'Republic of Korea, Seoul',
        gender: '남성',
        profileImage: 'https://minio.admin.com/bucket/aaa.jpg',
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '유저 정보가 없습니다.',
      error: 'NOT FOUND',
    }),
  },
};
