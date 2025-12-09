import {
  createErrorResponse,
  createResponse,
  createMessageResponse,
  createServerExceptionResponse,
} from '../../common';

export const PortfolioResponse = {
  savePortfolio: {
    201: createResponse({
      statusCode: 201,
      message: '포트폴리오 저장 성공',
      data: {
        portfolioId: 8,
        portfolioTitle: '포트폴리오 제목',
        startPeriod: '2020-01',
        endPeriod: '2022-12',
        description: '포트폴리오 설명',
        displayOrder: 3,
        userId: 30,
        personnal: 5,
        deployment: '포트폴리오 배포 중 - https://www.naver.com',
        performance: '포트폴리오 성과',
        positions: [
          {
            portfolioPositionId: 14,
            position: '개발 PM',
          },
          {
            portfolioPositionId: 15,
            position: '기획 PL',
          },
        ],
        stacks: [
          {
            portfolioStackId: 8,
            stackId: 1,
            stack: 'React',
          },
        ],
        portfolioImages: [
          {
            portfolioImageId: 8,
            imageFileName: '이미지/파일 명',
          },
        ],
        urls: [
          {
            portfolioUrlId: 8,
            urlName: 'url 명',
            urlPath: 'www.github.com',
          },
        ],
      },
    }),
  },
  updatePortfolio: {
    200: createResponse({
      statusCode: 200,
      message: '포트폴리오 수정 성공',
      data: {
        portfolioId: 8,
        portfolioTitle: '포트폴리오 제목',
        startPeriod: '2020-01',
        endPeriod: '2022-12',
        description: '포트폴리오 설명',
        displayOrder: 3,
        userId: 30,
        personnal: 5,
        deployment: '포트폴리오 배포 중 - https://www.naver.com',
        performance: '포트폴리오 성과',
        positions: [
          {
            portfolioPositionId: 1,
            position: '기획',
          },
          {
            portfolioPositionId: 14,
            position: '개발 PM',
          },
          {
            portfolioPositionId: 15,
            position: '기획 PL',
          },
        ],
        stacks: [
          {
            portfolioStackId: 8,
            stackId: 1,
            stack: 'React',
          },
        ],
        portfolioImages: [
          {
            portfolioImageId: 1,
            imageFileName: '이미지/파일 명',
          },
          {
            portfolioImageId: 8,
            imageFileName: '이미지/파일 명',
          },
        ],
        urls: [
          {
            portfolioUrlId: 1,
            urlName: 'url 명',
            urlPath: 'www.github.com',
          },
          {
            portfolioUrlId: 8,
            urlName: 'url 명',
            urlPath: 'www.github.com',
          },
        ],
      },
    }),

    400: createErrorResponse({
      statusCode: 400,
      message: "이미 '개발 PM' 포지션이 존재합니다.",
      error: 'BAD REQUEST',
    }),

    404: createErrorResponse({
      statusCode: 404,
      message:
        '해당 포트폴리오가 존재하지 않습니다. | "해당 포지션 정보는 존재하지 않습니다. | 해당 이미지 정보는 존재하지 않습니다. | 해당 URL 정보는 존재하지 않습니다.',
      error: 'NOT FOUND',
    }),
  },
  softDeletePortfolio: {
    200: createMessageResponse({
      statusCode: 200,
      message: '포트폴리오 soft delete 성공',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '해당 포트폴리오가 존재하지 않습니다.',
      error: 'NOT FOUND',
    }),
  },
  updateIsPortfolio: {
    200: createMessageResponse({
      statusCode: 200,
      message: '내 포트폴리오 공개여부 수정 성공',
    }),
  },
  findMyPortfolioList: {
    200: createResponse({
      statusCode: 200,
      message: '내 포트폴리오 리스트 조회 성공',
      data: {
        userId: 30,
        isPortfolio: false,
        portfolios: [
          {
            portfolioId: 7,
            portfolioTitle: '포트폴리오 제목',
            startPeriod: '2020-01',
            endPeriod: '2022-12',
            description: '포트폴리오 설명',
            displayOrder: 1,
            portfolioImage: 'https://minio.com/portfolio/images/aaa.img',
          },
          {
            portfolioId: 8,
            portfolioTitle: '포트폴리오 제목',
            startPeriod: '2020-01',
            endPeriod: '2022-12',
            description: '포트폴리오 설명',
            displayOrder: 2,
            portfolioImage: 'https://minio.com/portfolio/images/aaa.img',
          },
        ],
      },
    }),
  },
  findPortfolioDetail: {
    200: createResponse({
      statusCode: 200,
      message: '포트폴리오 상세 정보 조회 성공',
      data: {
        portfolioId: 8,
        portfolioTitle: '포트폴리오 제목',
        startPeriod: '2020-01',
        endPeriod: '2022-12',
        description: '포트폴리오 설명',
        displayOrder: 2,
        userId: 30,
        personnal: 5,
        deployment: '포트폴리오 배포 중 - https://www.naver.com',
        performance: '포트폴리오 성과',
        positions: [
          { portfolioPositionId: 1, position: '기획' },
          { portfolioPositionId: 14, position: '개발 PM' },
          { portfolioPositionId: 15, position: '기획 PL' },
        ],
        stacks: [{ portfolioStackId: 8, stackId: 1, stack: 'React' }],
        portfolioImages: [
          {
            portfolioImageId: 1,
            imageFileName: '이미지/파일 명',
            imageFilePath: 'https://minio.com/portfolio/images/aaa.img',
          },
          {
            portfolioImageId: 8,
            imageFileName: '이미지/파일 명',
            imageFilePath: 'https://minio.com/portfolio/images/aaa.img',
          },
        ],
        urls: [
          { portfolioUrlId: 1, urlName: 'url 명', urlPath: 'www.github.com' },
          { portfolioUrlId: 8, urlName: 'url 명', urlPath: 'www.github.com' },
        ],
      },
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '해당 포트폴리오 조회 권한이 없습니다.',
      error: 'FORBIDDEN',
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '존재하지 않는 포트폴리오입니다.',
      error: 'NOT FOUND',
    }),
  },
  updatePortfolioDisplayOrder: {
    200: createResponse({
      statusCode: 200,
      message: '포트폴리오 우선순위 수정 성공',
      data: {
        userId: 30,
        isPortfolio: false,
        portfolios: [
          {
            portfolioId: 8,
            portfolioTitle: '포트폴리오 제목',
            startPeriod: '2020-01',
            endPeriod: '2022-12',
            description: '포트폴리오 설명',
            displayOrder: 1,
            portfolioImage: 'https://minio.com/portfolio/images/aaa.img',
          },
          {
            portfolioId: 7,
            portfolioTitle: '포트폴리오 제목',
            startPeriod: '2020-01',
            endPeriod: '2022-12',
            description: '포트폴리오 설명',
            displayOrder: 2,
            portfolioImage: 'https://minio.com/portfolio/images/aaa.img',
          },
        ],
      },
    }),
    400: createErrorResponse({
      statusCode: 400,
      message:
        '중복된 우선순위가 있습니다. | 포트폴리오 목록이 현재와 일치하지 않습니다.',
      error: 'BAD REQUEST',
    }),
  },
};
