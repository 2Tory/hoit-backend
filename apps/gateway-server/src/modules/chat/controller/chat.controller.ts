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
import { RequestChatBlockDto, RequestChatSaveGroupDto } from 'common-nestjs';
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

  @ApiOperation({ summary: '유저 채팅방 조회' })
  @Get('/user/:chatRoomId')
  public async findUserChat(
    @GetUser() user: User,
    @Param('chatRoomId') chatRoomId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.find.user', { user, chatRoomId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '유저 채팅방 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '단체 채팅방 생성' })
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

  @ApiOperation({ summary: '단체 채팅방 조회' })
  @Get('/group/:chatRoomId')
  public async findGroupChat(
    @GetUser() user: User,
    @Param('chatRoomId') chatRoomId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.find.group', { user, chatRoomId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '단체 채팅방 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '채팅방 정보 조회' })
  @Get('/info/:chatRoomId')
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

  @ApiOperation({ summary: '채팅 전송' })
  @ApiBody({ type: RequestChatSendMessageDto })
  @Post('/send')
  public async sendMessage(
    @GetUser() user: User,
    @Body() dto: RequestChatSendMessageDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.send', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '채팅 전송 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '읽지 않은 채팅 조회' })
  @Get('/unread')
  public async findAllUnReadMessage(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.unread', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '읽지 않은 채팅 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '대화 상대 차단' })
  @ApiBody({ type: RequestChatBlockDto })
  @Post('/block')
  public async block(
    @GetUser() user: User,
    @Body() dto: RequestChatBlockDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('block.save.chat', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '읽지 않은 채팅 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '채팅방 나가기' })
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
  @Delete('/:chatRoomId/:targetUserId')
  public async softDeleteMember(
    @GetUser() user: User,
    @Param('chatRoomId') chatRoomId: number,
    @Param('targetUserId') targetUserId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('chat.room.member.kick.soft.delete', { user, chatRoomId, targetUserId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '채팅방 멤버 내보내기 성공',
      statusCode: 200,
    });
  }
}
