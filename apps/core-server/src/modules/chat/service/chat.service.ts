import {
  ChatGroupDto,
  ChatIndividualDto,
  ChatRoomMessagesDto,
  NotFoundException,
  RequestChatSaveUserDto,
  RequestChatSendMessageDto,
  RequestSaveChatGroupMemberDto,
} from 'common-nestjs';
// ** Nest Imports
import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import ChatRoomRepository from '../repository/chat-room.repository';
import ChatRoomMemberRepository from '../repository/chat-room.member.repository';
import ChatMessageRepository from '../repository/chat-message.repository';
import { Transactional } from 'typeorm-transactional';
import {
  BadRequestException,
  ChatRoomType,
  ConflictException,
  ForbiddenException,
  InternalServerErrorException,
  RequestChatSaveGroupDto,
  User,
} from 'common-nestjs';
import ProjectService from '../../project/service/project.service';
import { NotFoundError } from 'rxjs';
import { ChatMapper } from '../mapper/chat.mapper';
import { ChatResponseMapper } from '../mapper/chat.response.mapper';
import EngineerService from '../../engineer/service/engineer.service';
import ChatMessage from '../domain/chat-message.entity';
import InteractionService from '../../interaction/service/interaction.service';
import ChatRoomMember from '../domain/chat-room.member.entity';
import ProfileHelperService from '../../profile/service/profile.helper.service';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class ChatService {
  constructor(
    private readonly chatRoomRepository: ChatRoomRepository,
    private readonly chatRoomMemberRepository: ChatRoomMemberRepository,
    private readonly chatMessageRepository: ChatMessageRepository,
    @Inject(forwardRef(() => ProjectService))
    private readonly projectService: ProjectService,
    @Inject(forwardRef(() => EngineerService))
    private readonly engineerService: EngineerService,
    @Inject(forwardRef(() => InteractionService))
    private readonly interactionService: InteractionService,
    @Inject(forwardRef(() => ProfileHelperService))
    private readonly profileHelperService: ProfileHelperService,
  ) {}

  private logger = new Logger(ChatService.name);

  private mapper = new ChatMapper();
  private responseMapper = new ChatResponseMapper();

  /**
   * 채팅방 리스트 조회
   * @param user 로그인 user
   */
  public async findAllChatRoom(user: User) {
    const userId = +user.userId;
    const makerProject = await this.projectService.findMakerProject(userId);
    const makerProjectIds = makerProject.map((project) => project.projectId);
    const chatRooms = await this.chatRoomRepository.findAllInfo(userId);
    await Promise.all(
      chatRooms.map(async (chatRoom) => {
        if (chatRoom.roomType === ChatRoomType.INDIVIDUAL) {
          const otherUserId =
            await this.chatRoomMemberRepository.findOneOtherUser(
              userId,
              chatRoom.chatRoomId,
            );
          chatRoom.otherUserId = otherUserId?.userId.userId ?? -1;
          chatRoom.otherUserName = otherUserId?.userId.name ?? '알 수 없음';

          chatRoom.otherUserType = makerProjectIds.includes(chatRoom.projectId)
            ? 'Engineer'
            : 'Maker';
        }

        return chatRoom;
      }),
    );

    const groupChatProjectIds = new Set(
      chatRooms
        .filter((chatRoom) => chatRoom.roomType === ChatRoomType.GROUP)
        .map((chatRoom) => chatRoom.projectId),
    );
    const unMakeProjectGroupChat = makerProject.filter(
      (project) => !groupChatProjectIds.has(project.projectId),
    );

    return { chatRooms, unMakeProjectGroupChat };
  }

  /**
   * 프로젝트 개인 채팅방 생성
   * @param user 로그인 user
   * @param dto 개인 채팅방 정보 RequestChatSaveUserDto
   * @returns 개인 채팅방 정보 ChatIndividualDto
   */
  @Transactional()
  public async saveUserRoom(
    user: User,
    dto: RequestChatSaveUserDto,
  ): Promise<ChatIndividualDto> {
    const userId = +user.userId;
    try {
      await this.projectService.findMyProjectId(userId, dto.projectId);
      await this.engineerService.hasSupportOrProposal(
        dto.userId,
        dto.projectId,
      );
      await this.hasIndividualChatRoom(dto.projectId, userId, dto.userId);

      const info = this.mapper.toChatRoomEntity(
        userId,
        dto.projectId,
        ChatRoomType.INDIVIDUAL,
      );
      const chat = await this.chatRoomRepository.save(info);

      const member = this.mapper.toChatRoomMemberEntity(
        dto.userId,
        chat.chatRoomId,
      );
      const me = this.mapper.toChatRoomMemberEntity(userId, chat.chatRoomId);
      const chatMember = await this.chatRoomMemberRepository.save(member);
      await this.chatRoomMemberRepository.save(me);

      return this.responseMapper.toIndividualRoomInfoDto(chat, chatMember);
    } catch (error) {
      this.logger.error(error.stack);
      if (
        error instanceof ForbiddenException ||
        error instanceof BadRequestException ||
        error instanceof ConflictException
      )
        throw error;
      throw new InternalServerErrorException(
        '프로젝트 그룹 채팅방 생성 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 프로젝트 그룹 채팅방 생성
   * @param user 로그인 user 정보
   * @param dto 그룹 채팅 정보 RequestChatSaveGroupDto
   * @returns 그룹채팅 정보 ChatGroupDto
   */
  @Transactional()
  public async saveGroupRoom(
    user: User,
    dto: RequestChatSaveGroupDto,
  ): Promise<ChatGroupDto> {
    try {
      const userId = +user.userId;
      await this.projectService.findMyProjectId(userId, dto.projectId);
      await this.hasGroupChatRoom(dto.projectId);

      const members = await this.projectService.findProjectMembers(
        dto.projectId,
      );
      if (!members || members.length == 0)
        throw new BadRequestException(
          '프로젝트에 멤버가 없어 채팅방을 생성할 수 없습니다.',
        );

      const info = this.mapper.toChatRoomEntity(
        userId,
        dto.projectId,
        ChatRoomType.GROUP,
      );
      const chat = await this.chatRoomRepository.save(info);

      const chatMembers = await Promise.all(
        members.map((member) => {
          const mem = this.mapper.toChatRoomMemberEntity(
            +member.userId.userId,
            chat.chatRoomId,
          );
          return this.chatRoomMemberRepository.save(mem);
        }),
      );
      return this.responseMapper.toGroupChatRoomInfoDto(chat, chatMembers);
    } catch (error) {
      this.logger.error(error.stack);
      if (
        error instanceof ForbiddenException ||
        error instanceof BadRequestException ||
        error instanceof ConflictException
      )
        throw error;
      throw new InternalServerErrorException(
        '프로젝트 그룹 채팅방 생성 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 채팅방 정보 조회
   * @param user 로그인 user
   * @param chatRoomId 채팅방 ID
   * @returns 채팅그룹 정보 ChatGroupDto
   */
  public async findChatInfo(
    user: User,
    chatRoomId: number,
  ): Promise<ChatGroupDto> {
    // 채팅방 참여 여부 확인
    await this.validateMyChatParticipation(+user.userId, chatRoomId);
    const chat = await this.chatRoomRepository.findOneByChatRoomId(chatRoomId);
    chat.chatRoomMembers = chat.chatRoomMembers.filter(
      (member) => !member.isDeleted,
    );
    const existMembers = chat.chatRoomMembers.map((m) => m.userId.userId);
    const members = await this.projectService.findProjectMembers(
      +chat.projectId.projectId,
    );
    let noInvitedMembers = [];
    if (chat.projectId.userId.userId == parseInt(user.userId)) {
      noInvitedMembers = members.filter(
        (m) => !existMembers.includes(m.userId.userId),
      );
    }
    return this.responseMapper.toChatInfoResponseDto(chat, noInvitedMembers);
  }

  /**
   * 채팅방 멤버 추가
   * @param userId 초대할 userId
   * @param chatRoomId 초대할 chatRoomId
   */
  @Transactional()
  public async saveChatMember(
    user: User,
    dto: RequestSaveChatGroupMemberDto,
  ): Promise<ChatRoomMember> {
    const chatRoomInfo = await this.findChatInfo(user, dto.chatRoomId);
    const notInvitedChatMembers =
      chatRoomInfo.notInvitedChatMembers?.map((mem) => mem.userId) ?? [];
    if (
      notInvitedChatMembers.length === 0 ||
      !notInvitedChatMembers.includes(dto.userId)
    ) {
      throw new NotFoundException(
        '해당 유저는 프로젝트에 참여하고 있지 않습니다.',
      );
    }
    const mem = this.mapper.toChatRoomMemberEntity(dto.userId, dto.chatRoomId);
    return await this.chatRoomMemberRepository.save(mem);
  }

  /**
   * 채팅방 메세지 조회
   * @param user 로그인 user
   * @param chatRoomId 채팅방 Id
   * @returns 채팅방 메세지 리스트
   */
  public async findAllChatMessage(
    user: User,
    chatRoomId: number,
  ): Promise<ChatRoomMessagesDto> {
    await this.validateMyChatParticipation(+user.userId, chatRoomId);
    const chatMessages =
      await this.chatMessageRepository.findAllByUserIdAndChatRoomId(chatRoomId);
    return this.responseMapper.toChatMessageResponseDto(chatMessages);
  }

  /**
   * 채팅 메세지 전송
   * @param user 로그인 user
   * @param dto RequestChatSendMessageDto 메세지정보
   */
  @Transactional()
  public async saveChatMessage(
    user: User,
    dto: RequestChatSendMessageDto,
    userIds: number[],
  ): Promise<any> {
    try {
      // 채팅방 참여 여부 확인
      await this.validateMyChatParticipation(+user.userId, dto.chatRoomId);
      const data = this.mapper.toChatMessageEntity(+user.userId, dto);

      const chatMessage = await this.chatMessageRepository.save(data);
      await this.chatRoomMemberRepository.updateLastReadMessageIdInChat(
        userIds,
        dto.chatRoomId,
        chatMessage.chatMessageId,
      );
      const chatUser = await this.chatRoomMemberRepository.findOneMember(+user.userId);
      return { ...chatMessage, name: chatUser.userId.name } as any

    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof ForbiddenException) throw error;
      throw new InternalServerErrorException(
        '채팅 전송 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 채팅방 나가기
   * @description chatRoomId 채팅방 나가기
   */
  @Transactional()
  public async softDeleteChatRoomMember(
    user: User,
    chatRoomId: number,
  ): Promise<void> {
    const userId = +user.userId;
    await this.validateMyChatParticipation(userId, chatRoomId);
    try {
      const chatRoom = await this.chatRoomRepository.findOneByChatRoomId(
        chatRoomId,
      );

      if (!chatRoom) {
        throw new NotFoundException('채팅방을 찾을 수 없습니다.');
      }
      const activeMembers = chatRoom.chatRoomMembers.filter(
        (m) => !m.isDeleted,
      );

      await this.chatRoomMemberRepository.softDeleteWithUpdate(
        userId,
        chatRoomId,
      );

      if (activeMembers.length === 1) {
        await this.chatRoomRepository.softDeleteWithUpdate(chatRoomId);
      }
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof NotFoundError || error instanceof ForbiddenException)
        throw error;
      throw new InternalServerErrorException(
        '채팅방 나가기 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 채팅방 멤버 내보내기
   * @description 본인이 메이커인 프로젝트 그룹 채팅방에서 채팅방 멤버 내보내기
   */
  @Transactional()
  public async softDeleteChatRoomMemberKick(
    user: User,
    chatRoomId: number,
    targetUserId: number,
  ): Promise<void> {
    const userId = +user.userId;
    try {
      const chatRoom = await this.chatRoomRepository.findOneByMakerChatRoom(
        userId,
        chatRoomId,
      );
      if (!chatRoom)
        throw new ForbiddenException(
          '해당 채팅방에 접근할 수 있는 권한이 없습니다.',
        );
      await this.validateUserChatParticipation(targetUserId, chatRoomId);

      // 멤버 내보내기
      await this.chatRoomMemberRepository.softDeleteWithUpdate(
        targetUserId,
        chatRoomId,
      );
    } catch (error) {
      this.logger.error(error.stack);
      if (
        error instanceof ForbiddenException ||
        error instanceof BadRequestException
      )
        throw error;
      throw new InternalServerErrorException(
        '채팅방 멤버 내보내기 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 대화상대 차단
   * @param user 로그인 user
   * @param targetUserId 대화 상대 차단할 userId
   */
  @Transactional()
  public async chatMemberBlock(
    user: User,
    targetUserId: number,
  ): Promise<void> {
    const profileId = (await this.profileHelperService.findOneProfile(targetUserId))
      .profileId;
    const userId = +user.userId;
    const block = await this.interactionService.findOneBlockProfile(
      userId,
      targetUserId,
    );
    try {
      if (block) {
        throw new ConflictException('이미 차단한 사용자입니다.');
      }
      const blockDto = this.mapper.toRequestProfileBlockDto(profileId);
      await this.interactionService.saveBlockProfile(user, blockDto);
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof ConflictException) throw error;
      throw new InternalServerErrorException(
        '대화 상대 차단 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 회원탈퇴시 본인 참여 정보
   * @param userId 유저 ID
   * @param projectIds 메이커 프로젝트 id 배열
   */
  @Transactional()
  public async softDeletedMyChat(userId: number): Promise<void> {
    try {
      const chatRoomIds = await this.chatRoomMemberRepository.findAllChatRoomId(
        userId,
      );

      await Promise.all(
        chatRoomIds.map(async (chatRoomId) => {
          const activeMembers =
            await this.chatRoomMemberRepository.findAllActiveMember(chatRoomId);
          if (
            activeMembers.length === 1 &&
            activeMembers[0].userId.userId === userId
          ) {
            await this.chatRoomRepository.softDeleteWithUpdate(chatRoomId);
          }
        }),
      );
      await this.chatRoomMemberRepository.softDeleteMyAllWithUpdate(userId);
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '유저 참여 채팅 정보 삭제 시 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 채팅방 입장
   */
  @Transactional()
  public async joinChatRoom(user: User, chatRoomId: number): Promise<void> {
    await this.validateMyChatParticipation(+user.userId, chatRoomId);
    try {
      const lastChatMessage =
        await this.chatMessageRepository.findOneLastMessage(chatRoomId);

      if (lastChatMessage){
        await this.chatRoomMemberRepository.updateLastReadMessageId(
          +user.userId,
          chatRoomId,
          lastChatMessage.chatMessageId,
        );
      }
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '채팅방 입장 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 프로젝트 그룹채팅방 여부 확인
   */
  private async hasGroupChatRoom(projectId: number): Promise<void> {
    const exist = await this.chatRoomRepository.findOneGroupByProjectId(
      projectId,
    );

    if (exist)
      throw new ConflictException(
        '이미 해당 프로젝트에 대한 그룹 채팅방이 존재합니다.',
      );
  }

  /**
   * 프로젝트 개인채팅방 여부 확인
   */
  private async hasIndividualChatRoom(
    projectId: number,
    userId: number,
    targetId: number,
  ): Promise<void> {
    const exist = await this.chatRoomRepository.findOneIndividualByProjectId(
      projectId,
      userId,
      targetId,
    );
    if (exist)
      throw new ConflictException(
        '이미 해당 프로젝트에 대한 그룹 채팅방이 존재합니다.',
      );
  }

  /**
   * 본인 채팅방 참여 여부 확인
   * @throw ForbiddenException 해당 채팅방에 접근할 수 있는 권한이 없습니다.
   */
  private async validateMyChatParticipation(
    userId: number,
    chatRoomId: number,
  ): Promise<void> {
    const exist = await this.chatRoomRepository.findByUserIdAndChatRoomId(
      userId,
      chatRoomId,
    );
    if (!exist)
      throw new ForbiddenException(
        '해당 채팅방에 접근할 수 있는 권한이 없습니다.',
      );
  }

  /**
   * 다른멤버 채팅방 참여 여부 확인
   * @throw BadRequestException 해당 유저는 채팅방에 참여하고 있지 않습니다.
   */
  private async validateUserChatParticipation(
    targetId: number,
    chatRoomId: number,
  ): Promise<void> {
    const exist = await this.chatRoomRepository.findByUserIdAndChatRoomId(
      targetId,
      chatRoomId,
    );
    if (!exist)
      throw new BadRequestException(
        '해당 유저는 채팅방에 참여하고 있지 않습니다.',
      );
  }
}
