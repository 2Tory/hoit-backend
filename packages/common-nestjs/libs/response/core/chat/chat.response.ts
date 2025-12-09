import {
  createErrorResponse,
  createResponse,
  createMessageResponse,
  createServerExceptionResponse,
} from '../../common';

export const ChatResponse = {
  findChatRoomList: {
    200: createResponse({
      statusCode: 200,
      message: '채팅방 조회 성공',
      data: {
        chatRooms: [
          {
            chatRoomId: 1,
            roomType: '개인',
            projectId: 1,
            title: '프로젝트 제목',
            lastMessageId: null,
            lastMessage: null,
            lastMessageCreatedDate: null,
            unRead: 0,
            otherUserId: 2,
            otherUserName: '이름',
            otherUserType: 'Maker',
          },
          {
            chatRoomId: 2,
            roomType: '그룹',
            projectId: 1,
            title: '프로젝트 제목',
            lastMessageId: null,
            lastMessage: null,
            lastMessageCreatedDate: null,
            unRead: 0,
          },
        ],
        unMakeProjectGroupChat: [
          {
            projectId: 2,
            title: '프로젝트 제목',
          },
        ],
      },
    }),
  },
  saveChatRoomUser: {
    200: createResponse({
      statusCode: 200,
      message: '유저 채팅방 생성 성공',
      data: {
        chatRoomId: 3,
        projectId: 1,
        chatMember: {
          chatRoomMemberId: 4,
          userId: 3,
          isDeleted: false,
        },
      },
    }),
    400: createErrorResponse({
      statusCode: 400,
      message: '해당 프로젝트에 대한 제안 또는 참여 요청이 존재하지 않습니다.',
      error: 'BAD REQUEST',
    }),
  },
  saveChatRoomGroup: {
    200: createResponse({
      statusCode: 200,
      message: '단체 채팅방 생성 성공',
      data: {
        chatRoomId: 4,
        projectId: 2,
        chatMembers: [
          {
            chatRoomMemberId: 6,
            userId: 30,
            isDeleted: false,
          },
        ],
      },
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '해당 프로젝트를 조회할 권한이 없습니다.',
      error: 'FORBIDDEN',
    }),
  },
  findChatRoomInfo: {
    200: createResponse({
      statusCode: 200,
      message: '채팅방 정보 조회 성공',
      data: {
        chatRoomId: 2,
        projectId: 1,
        title: '프로젝트 제목',
        chatRoomType: '그룹',
        chatMembers: [
          {
            userId: 30,
            name: '이름',
            isDeleted: false,
          },
        ],
        notInvitedChatMembers: [
          {
            userId: 1,
            name: '홍길동',
            isDeleted: false,
          },
        ],
      },
    }),
  },
  saveChatRoomMember: {
    200: createResponse({
      statusCode: 200,
      message: '채팅방 그룹 멤버 초대 성공',
      data: {
        userId: 1,
        chatRoom: 2,
        createdDate: '2025-08-03T15:45:48.566Z',
        modifiedDate: '2025-08-03T15:45:48.566Z',
        chatRoomMemberId: 10,
        deletedDate: null,
        isDeleted: 0,
      },
    }),
    404: createErrorResponse({
      statusCode: 404,
      message: '해당 유저는 프로젝트에 참여하고 있지 않습니다.',
      error: 'NOT FOUND',
    }),
  },
  findChatMessage: {
    200: createResponse({
      statusCode: 200,
      message: '채팅방 메세지 조회 성공',
      data: {
        chatRoomId: 2,
        chatMessages: [
          {
            userId: 30,
            name: '이름',
            chatMessageId: 1,
            message: '채팅입니다',
            unReadCount: 0,
            createdDate: '2025-08-03T15:55:24.069Z',
          },
          {
            userId: 1,
            name: '홍길동',
            chatMessageId: 2,
            message: '봤습니다',
            unReadCount: 1,
            createdDate: '2025-08-03T15:56:15.978Z',
          },
        ],
      },
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '해당 채팅방에 접근할 수 있는 권한이 없습니다.',
      error: 'FORBIDDEN',
    }),
  },
  saveChatMemberBlock: {
    200: createMessageResponse({
      statusCode: 200,
      message: '대화 상대 차단 성공',
    }),
    409: createErrorResponse({
      statusCode: 409,
      message: '이미 차단한 사용자입니다.',
      error: 'CONFLICT',
    }),
  },
  softDeleteChatRoomMemberKick: {
    200: createMessageResponse({
      statusCode: 200,
      message: '채팅방 멤버 내보내기 성공',
    }),
    400: createErrorResponse({
      statusCode: 400,
      message: '해당 유저는 채팅방에 참여하고 있지 않습니다.',
      error: 'BAD REQUEST',
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '해당 채팅방에 접근할 수 있는 권한이 없습니다.',
      error: 'FORBIDDEN',
    }),
  },
  softDeleteChatRoomMember: {
    200: createMessageResponse({
      statusCode: 200,
      message: '채팅방 나가기 성공',
    }),
    403: createErrorResponse({
      statusCode: 403,
      message: '해당 채팅방에 접근할 수 있는 권한이 없습니다.',
      error: 'FORBIDDEN',
    }),
  },
};
