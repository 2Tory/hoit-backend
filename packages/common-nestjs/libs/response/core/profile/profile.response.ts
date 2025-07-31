import {
  createErrorResponse,
  createResponse,
  createServerExceptionResponse,
} from '../../common';

export const ProfileResponse = {
  updateProfileImage: {
    200: createResponse({
      statusCode: 200,
      message: '프로필 이미지 저장 성공',
      data: {
        profileImage: 'https://cdn.example.com/path/to/image.jpg',
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '프로필이 존재하지 않습니다.',
      error: 'NOT FOUND',
    }),
    500: createServerExceptionResponse(),
  },
};
