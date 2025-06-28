// ** Nest Imports
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ClientProxy, MessagePattern, Payload, RpcException } from '@nestjs/microservices';

// ** Custom Imports
import { ForbiddenException, RequestChatBlockDto, RequestChatSaveGroupDto } from 'common-nestjs';
import { RequestChatSaveUserDto } from 'common-nestjs';
import { RequestChatSendMessageDto } from 'common-nestjs';
import { User } from 'common-nestjs';
import { GetUser } from 'common-nestjs';

// ** Swagger Imports
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

// ** Utils Imports
import { CommonResponse } from 'common-nestjs';

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';


@Controller()
export default class ChatHandlerController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @MessagePattern('chat.room.join')
  public async handleJoinRoom(
    @Payload() data: { roomId: string; user: User },
  ): Promise<any> {
    try {
      const { user, roomId } = data;
      await this.userServiceClient
        .send('chat.room.join', { user, chatRoomId: Number(roomId) })
        .toPromise();
    } catch (error) {
      throw new RpcException({
        statusCode: error.statusCode || 500,
        message: error.message || '알 수 없는 오류가 발생했습니다.',
      });
    }
  }

  @MessagePattern('chat.message.save')
  public async sendMessage(
    @Payload() data: { user: User; dto: RequestChatSendMessageDto; userIds: number[] },
  ): Promise<any> {
    const { user, dto, userIds } = data;
    try {
      const save = await this.userServiceClient
        .send('chat.message.save', { user, dto, userIds })
        .toPromise();

      return CommonResponse.createResponse({
        data: save,
        message: '채팅 전송 성공',
        statusCode: 200,
      });
    } catch (error) {
      throw new RpcException({
        statusCode: error.statusCode || 500,
        message: error.message || '알 수 없는 오류가 발생했습니다.',
      });
    }
  }
}
