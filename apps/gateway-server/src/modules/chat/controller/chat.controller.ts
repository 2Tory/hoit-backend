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
import { ClientProxy } from '@nestjs/microservices';

// ** Custom Imports
import {
  RequestChatSaveGroupDto,
  RequestChatSaveUserDto,
  RequestChatSendMessageDto,
  RequestSaveChatGroupMemberDto,
} from 'common-nestjs';
import { User, GetUser } from 'common-nestjs';
import { ChatResponse } from 'common-nestjs';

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

@ApiTags('Chat')
@UseGuards(JwtAccessGuard)
@ApiBearerAuth('access-token')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/chat', version: '1' })
export default class ChatController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: '채팅방 리스트 조회' })
  @ApiResponse(ChatResponse.findChatRoomList[200])
  @Get('/')
  public async findAll(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.find.all', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '채팅방 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '유저 채팅방 생성' })
  @ApiResponse(ChatResponse.saveChatRoomUser[200])
  @ApiResponse(ChatResponse.saveChatRoomUser[400])
  @ApiBody({ type: RequestChatSaveUserDto })
  @Post('/user')
  public async saveUserRoom(
    @GetUser() user: User,
    @Body() dto: RequestChatSaveUserDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.save.user', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '유저 채팅방 생성 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '단체 채팅방 생성' })
  @ApiResponse(ChatResponse.saveChatRoomGroup[200])
  @ApiResponse(ChatResponse.saveChatRoomGroup[403])
  @ApiBody({ type: RequestChatSaveGroupDto })
  @Post('/group')
  public async saveGroupRoom(
    @GetUser() user: User,
    @Body() dto: RequestChatSaveGroupDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.save.group', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '단체 채팅방 생성 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '채팅방 정보 조회' })
  @ApiResponse(ChatResponse.findChatRoomInfo[200])
  @Get('/:chatRoomId')
  public async findChatInfo(
    @GetUser() user: User,
    @Param('chatRoomId') chatRoomId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.find.info', { user, chatRoomId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '채팅방 정보 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '채팅방 그룹 멤버 초대' })
  @ApiBody({ type: RequestSaveChatGroupMemberDto })
  @ApiResponse(ChatResponse.saveChatRoomMember[200])
  @ApiResponse(ChatResponse.saveChatRoomMember[404])
  @Post('/group/update')
  public async updateChatRoomGroupMember(
    @GetUser() user: User,
    @Body() dto: RequestSaveChatGroupMemberDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.member.save', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '채팅방 그룹 멤버 초대 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '채팅 전송' })
  @ApiBody({ type: RequestChatSendMessageDto })
  @Post('/send')
  public async sendMessage(
    @GetUser() user: User,
    @Body() dto: RequestChatSendMessageDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.message.save', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '채팅 전송 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '채팅방 메세지 조회' })
  @ApiResponse(ChatResponse.findChatMessage[200])
  @ApiResponse(ChatResponse.findChatMessage[403])
  @Get('/message/:chatRoomId')
  public async findAllChatMessage(
    @GetUser() user: User,
    @Param('chatRoomId') chatRoomId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.message.find.all', { user, chatRoomId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '채팅방 메세지 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '대화 상대 차단' })
  @ApiResponse(ChatResponse.saveChatMemberBlock[200])
  @ApiResponse(ChatResponse.saveChatMemberBlock[409])
  @Post('/block/:targetUserId')
  public async block(
    @GetUser() user: User,
    @Param('targetUserId') targetUserId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.member.block', { user, targetUserId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '대화 상대 차단 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '채팅방 나가기' })
  @ApiResponse(ChatResponse.softDeleteChatRoomMember[200])
  @ApiResponse(ChatResponse.softDeleteChatRoomMember[403])
  @Delete('/:chatRoomId')
  public async softDelete(
    @GetUser() user: User,
    @Param('chatRoomId') chatRoomId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.room.member.soft.delete', { user, chatRoomId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '채팅방 나가기 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '채팅방 멤버 내보내기' })
  @ApiResponse(ChatResponse.softDeleteChatRoomMemberKick[200])
  @ApiResponse(ChatResponse.softDeleteChatRoomMemberKick[400])
  @ApiResponse(ChatResponse.softDeleteChatRoomMemberKick[403])
  @Delete('/:chatRoomId/:targetUserId')
  public async softDeleteMember(
    @GetUser() user: User,
    @Param('chatRoomId') chatRoomId: number,
    @Param('targetUserId') targetUserId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.room.member.kick.soft.delete', {
        user,
        chatRoomId,
        targetUserId,
      })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '채팅방 멤버 내보내기 성공',
      statusCode: 200,
    });
  }
}
