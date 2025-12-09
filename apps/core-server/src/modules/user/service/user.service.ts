// ** Nest Imports
import { RedisService } from '@liaoliaots/nestjs-redis';
import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';

// ** Utils Imports
// ** Dto Imports
import {
  BadRequestException,
  EmploymentStatus,
  generatePassword,
  InternalServerErrorException,
  NotFoundException, ProjectInternalResponseDto,
  RequestGoogleLoginDto,
  RequestIsPortfolioDto,
  RequestSendVerificationCodeDto,
  RequestUserDeleteDto,
  RequestUserLoginDto,
  RequestUserPasswordDto,
  RequestUserSaveDto,
  RequestUserSimpleUpdateDto,
  RequestUserUpdateDto,
  RequestUserValidatePasswordDto,
  RequestVerifyCodeDto,
  SpecDto,
  TabsDto,
  UserInfoDto,
  UserInternalResponseDto,
  UserSpecDto,
} from 'common-nestjs';
import { Equal } from 'typeorm';
import { Transactional } from 'typeorm-transactional';
import { v4 as uuidv4 } from 'uuid';
import ChatService from '../../chat/service/chat.service';
import EngineerService from '../../engineer/service/engineer.service';
import InteractionService from '../../interaction/service/interaction.service';
import { MailService } from '../../mail/service/mail.service';
import PortfolioHelperService from '../../portfolio/service/portfolio.helper.service';
import ProfileHelperService from '../../profile/service/profile.helper.service';
import ProjectMemberRepository from '../../project/repository/project-member.repository';
import ProjectService from '../../project/service/project.service';
import SystemService from '../../system/service/system.service';
import AccountGoogle from '../domain/account-google.entity';
import AccountLocal from '../domain/account-local.entity';
import User from '../domain/user.entity';
import { UserMapper } from '../mapper/user.mapper';
import { UserResponseMapper } from '../mapper/user.response.mapper';
import AccountGoogleRepository from '../repository/account-google.repository';
import AccountLocalRepository from '../repository/account-local.repository';

// ** Custom Module Imports
import UserRepository from '../repository/user.repository';

@Injectable()
export default class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly accountLocalRepository: AccountLocalRepository,
    private readonly accountGoogleRepository: AccountGoogleRepository,
    private readonly projectMemberRepository: ProjectMemberRepository,
    private readonly redisService: RedisService,
    private readonly mailService: MailService,
    @Inject(forwardRef(() => ProjectService))
    private readonly projectService: ProjectService,
    @Inject(forwardRef(() => InteractionService))
    private readonly interactionService: InteractionService,
    @Inject(forwardRef(() => EngineerService))
    private readonly engineerService: EngineerService,
    @Inject(forwardRef(() => SystemService))
    private readonly systemService: SystemService,
    @Inject(forwardRef(() => ChatService))
    private readonly chatService: ChatService,
    @Inject(forwardRef(() => ProfileHelperService))
    private profileHelperService: ProfileHelperService,
    @Inject(forwardRef(() => PortfolioHelperService))
    private portfolioHelperService: PortfolioHelperService,
  ) {
    this.redisClient = this.redisService.getClient();
  }

  private logger = new Logger(UserService.name);
  private readonly redisClient;

  private mapper = new UserMapper();
  private responseMapper = new UserResponseMapper();

  /**
   * 로그인
   * @description: 유저를 로그인합니다.
   */
  public async login(dto: RequestUserLoginDto): Promise<AccountLocal> {
    const account = await this.accountLocalRepository.findByEmail(dto.email);
    if (!account) throw new NotFoundException('존재하지 않는 이메일입니다.');
    await account.validationPassword(dto.password);
    return account;
  }

  /**
   * 구글 로그인
   * @description: 구글로 유저를 로그인합니다.
   */
  public async googleLogin(dto: RequestGoogleLoginDto): Promise<AccountGoogle> {
    const account = await this.accountGoogleRepository.findByGoogleKey(
      dto.googleKey,
    );
    if (!account)
      throw new NotFoundException('Google 계정이 존재하지 않습니다.');
    return account;
  }

  /**
   * 이메일인증 코드 전송
   * @description: 인증코드를 전송합니다.
   */
  public async sendEmailCode(dto: RequestSendVerificationCodeDto) {
    const email = dto.email.trim().toLowerCase();
    const key = `verify:${email}`;
    const code = String(Math.floor(100000 + Math.random() * 900000));

    // 중복 방지 + TTL 설정
    const ok = await this.redisClient.set(key, code, 'NX', 'EX', 300);
    if (ok !== 'OK') {
      throw new BadRequestException('이미 인증번호가 발송되었습니다.');
    }

    try {
      await this.mailService.sendVerifyToken(email, code);
      return { email };
    } catch (err) {
      // 메일 실패 시 롤백
      await this.redisClient.del(key);
      this.logger.error(err);
      throw new InternalServerErrorException('인증 메일 발송에 실패했습니다.');
    }
  }

  /**
   * 인증코드 컴증
   * @description: 인증코드를 검증합니다.
   */
  public async verifyEmailCode(
    dto: RequestVerifyCodeDto,
  ): Promise<{ email: string; resetToken: string }> {
    const storedCode = await this.redisClient.get(`verify:${dto.email}`);

    if (!storedCode) {
      throw new BadRequestException(
        '인증 코드가 존재하지 않거나 만료되었습니다.',
      );
    }

    if (storedCode !== dto.code) {
      throw new BadRequestException('인증 코드가 일치하지 않습니다.');
    }

    await this.redisClient.del(`verify:${dto.email}`);

    //비밀번호 변경에서 사용
    const resetToken = uuidv4();
    await this.redisClient.set(
      `pwdreset:token:${resetToken}`,
      dto.email,
      'EX',
      600,
    );

    return { email: dto.email, resetToken: resetToken };
  }

  /**
   * 비밀번호 변경
   * @description: 유저의 비밀번호를 변경합니다.
   */
  public async updatePassword(
    user: User | undefined,
    dto: RequestUserPasswordDto,
  ) {
    const { password: newPassword, resetToken } = dto;

    //로그인 사용자
    if (user?.userId) {
      const local = await this.accountLocalRepository.findOne({
        where: { userId: user.userId as any },
      });
      if (!local) throw new NotFoundException('로컬 계정을 찾을 수 없습니다.');

      const { password, passwordSalts } = await generatePassword(newPassword);
      local.password = password;
      local.passwordSalts = passwordSalts;
      await this.accountLocalRepository.save(local);

      return { email: local.email };
    }

    //비로그인 사용자
    if (resetToken) {
      const key = `pwdreset:token:${resetToken}`;
      const email = await this.redisClient.get(key);
      if (!email) {
        throw new BadRequestException(
          '이메일 인증이 필요합니다. (토큰 만료 또는 유효하지 않음)',
        );
      }

      const local = await this.accountLocalRepository.findOne({
        where: { email },
      });
      if (!local) throw new NotFoundException('로컬 계정을 찾을 수 없습니다.');

      const { password, passwordSalts } = await generatePassword(newPassword);
      local.password = password;
      local.passwordSalts = passwordSalts;
      await this.accountLocalRepository.save(local);

      await this.redisClient.del(key);

      return { email: local.email };
    }

    throw new BadRequestException(
      '로그인 상태이거나, resetToken이 필요합니다.',
    );
  }

  /**
   * 비밀번호 검증
   * @description: 비밀번호를 검증합니다.
   */
  public async validatePassword(
    user: User,
    dto: RequestUserValidatePasswordDto,
  ): Promise<void> {
    const local = await this.accountLocalRepository.findOne({
      where: { userId: Equal(user.userId), isDeleted: false },
    });
    if (!local) throw new NotFoundException('계정 정보가 없습니다.');
    await local.validationPassword(dto.password);
  }

  /**
   * 유저 저장
   * @description: 유저를 저장합니다.
   */
  public async save(dto: RequestUserSaveDto): Promise<User> {
    if (await this.accountLocalRepository.existsByEmail(dto.email)) {
      throw new BadRequestException('이미 가입된 이메일입니다.', 409);
    }

    const user = this.userRepository.create({
      userUid: uuidv4(),
      name: dto.name,
      phoneNumber: dto.phoneNumber,
      birth: dto.birth,
      profileImage: dto.profileImage,
      country: dto.country,
      gender: dto.gender,
      rememberMe: false,
      conditions: dto.conditions,
      course: dto.course,
      isPortfolio: true,
      isDeleted: false,
    });

    await this.userRepository.save(user);

    const { password, passwordSalts } = await generatePassword(dto.password);
    await this.accountLocalRepository.save({
      userId: user,
      email: dto.email,
      password,
      passwordSalts,
    });

    // 기본 세팅 저장
    await this.systemService.save(user);

    return user;
  }

  /**
   * 유저 정보 수정
   * @description: 유저 정보를 수정합니다.
   */
  @Transactional()
  public async update(
    user: User,
    dto: RequestUserUpdateDto | RequestUserSimpleUpdateDto,
  ): Promise<User> {
    try {
      const info = this.mapper.toEntityFromUser(user.userId, dto);
      return await this.userRepository.save(info);
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        `개인정보 정보 수정 중 문제가 발생했습니다`,
      );
    }
  }

  /**
   * 회원탈퇴
   * @description 회원탈퇴 시 회원정보 전체 삭제
   */
  @Transactional()
  public async softDelete(
    user: User,
    dto: RequestUserDeleteDto,
  ): Promise<void> {
    try {
      const userInfo = await this.userRepository.findOneWithLoginType(
        user.userId,
      );
      if (!userInfo) {
        throw new NotFoundException('유저 정보가 없습니다.');
      }

      // 탈퇴 사유 저장
      if (dto.exitReason) {
        await this.systemService.updateExitReason(user.userId, dto.exitReason);
      }

      // 세팅 정보 제거
      await this.systemService.softDeleteAll(user.userId);
      // 프로젝트 요청 및 제안 제거
      await this.engineerService.softDeleteSupport(user.userId);
      // 프로젝트 제거
      const projectIds = await this.projectService.softDeleteMyProjectData(
        user.userId,
      );
      // 채팅정보 제거
      await this.chatService.softDeletedMyChat(user.userId);
      // 포트포리오 제거
      await this.portfolioHelperService.softDeleteAll(user.userId);
      // 프로필 제거
      const profileId = await this.profileHelperService.softDelete(user.userId);
      // 관심, 차단 제거
      if (profileId !== -1) {
        await this.interactionService.softDeleteMyInteractions(
          user.userId,
          profileId,
          projectIds,
        );
      }

      // 최근검색어 삭제
      await this.profileHelperService.softDeleteWithUpdateByUserId(user.userId);
      await this.projectService.softDeleteWithUpdateByUserId(user.userId);

      // 로그인 정보 제거
      if (userInfo.accountLocal) {
        await this.accountLocalRepository.softDeleteWithUpdate(
          userInfo.accountLocal.accountLocalId,
        );
      } else {
        await this.accountGoogleRepository.softDeleteWithUpdate(
          userInfo.accountGoogle.accountGoogleId,
        );
      }

      // user 제거
      await this.userRepository.softDeleteWithUpdate(user.userId);
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        '유저 정보 삭제 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 포트폴리오 공개여부 수정
   * @description: 유저 포트폴리오 공개여부 수정합니다
   */
  @Transactional()
  public async updateIsPortfolio(
    user: User,
    dto: RequestIsPortfolioDto,
  ): Promise<void> {
    try {
      const userInfo = await this.userRepository.findOne({
        where: { userId: user.userId, deletedDate: null },
      });

      if (!userInfo) throw new NotFoundException('유저 정보가 없습니다.');

      await this.userRepository.update(userInfo.userId, {
        isPortfolio: dto.isPortfolio,
      });
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        `포트폴리오 공개여부 수정 중 문제가 발생했습니다`,
      );
    }
  }

  /**
   * 포트폴리오 공개여부 조회
   * @description: 유저 포트폴리오 공개여부 조회합니다
   */
  public async findOneIsPortfolio(userId: number): Promise<User> {
    const userInfo = await this.userRepository.findOne({
      where: { userId: userId, deletedDate: null },
      select: ['userId', 'isPortfolio'],
    });

    if (!userInfo) throw new NotFoundException('유저 정보가 없습니다.');

    return userInfo;
  }

  /**
   * 유저 스펙 조회
   * @description: 마이페이지에 사용하는 유저 스펙을 조회합니다.
   */
  public async findOneSpec(user: User): Promise<UserSpecDto> {
    const [profile, portfolioCount, likeCount] = await Promise.all([
      this.profileHelperService.findOneProfile(user.userId),
      this.portfolioHelperService.countByUserId(user.userId),
      this.interactionService.countMyLikes(user.userId),
    ]);

    // 프로필 존재여부, 필드(제목,소개) 채움 여부로 확인
    const isProfileCompleted = (p?: {
      profileTitle?: string;
      detail?: string;
    }) =>
      !!p &&
      typeof p.profileTitle === 'string' &&
      p.profileTitle.trim().length > 0 &&
      typeof p.detail === 'string' &&
      p.detail.trim().length > 0;

    const profileState = isProfileCompleted(profile);

    const tabs: TabsDto = {
      profileState,
      portfolioCount,
      likeCount,
    };

    if (!profileState) {
      return {
        tabs,
        spec: null,
      };
    }

    // 포지션, 스택, 커리어
    const [positions, stacks, careers] = await Promise.all([
      this.profileHelperService.findPositionsByProfileId(profile.profileId),
      this.profileHelperService.findStacksByProfileId(profile.profileId),
      this.profileHelperService.findCareersByProfileId(profile.profileId),
    ]);

    // 현재 재직 회사
    const employed =
      careers.find((c) => c.status === EmploymentStatus.MPLOYED) ?? null;
    const company = employed?.company ?? null;

    // 경력(년,월) 합산 계산
    const toYm = (ym?: string) => {
      if (!ym) return undefined;
      const [y, m] = ym.split('-').map((v) => parseInt(v, 10));
      if (!Number.isFinite(y) || !Number.isFinite(m)) return undefined;
      return new Date(y, m - 1, 1);
    };

    // 달 수 차이
    const diffMonths = (a: Date, b: Date) =>
      (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());

    const now = new Date();

    // 재직중이면 end = now, 그렇지 않으면 endCareer 사용
    const totalMonths = careers
      .map((c) => {
        const start = toYm(c.startCareer);
        if (!start) return 0;

        const end =
          c.status === EmploymentStatus.MPLOYED
            ? now
            : toYm(c.endCareer) ?? now;

        const months = diffMonths(start, end);
        return months > 0 ? months : 0;
      })
      .reduce((a, b) => a + b, 0);

    const career = {
      years: Math.floor(totalMonths / 12),
      months: totalMonths % 12,
    };

    const spec: SpecDto = {
      company,
      career,
      positions,
      stacks,
    };

    return { tabs, spec };
  }

  /**
   * 개인정보 조회
   * @description: 개인정보를 조회합니다.
   */
  public async findOne(user: User): Promise<UserInfoDto> {
    const u = await this.userRepository.findOneWithLoginType(user.userId);
    if (!u) {
      throw new NotFoundException('유저 정보가 없습니다.');
    }

    return this.responseMapper.toUserResponseDto(u);
  }

  /**
   * 유저 정보 조회
   * @description: task server에서 유저 정보를 조회합니다.
   */
  public async findOneInternal(user: User): Promise<UserInternalResponseDto> {
    try {
      const userInfo = await this.userRepository.findOne({
        where: { userId: user.userId, deletedDate: null },
        relations: ['accountLocal', 'accountGoogle'],
      });

      if (!userInfo) {
        throw new NotFoundException('유저 정보가 없습니다.');
      }

      return {
        userId: userInfo.userId,
        userUid: userInfo.userUid,
        name: userInfo?.name,
        email:
          userInfo?.accountLocal?.email || userInfo?.accountGoogle?.googleKey,
        phoneNumber: userInfo?.phoneNumber,
        birth: userInfo?.birth,
        gender: userInfo?.gender,
        profileImage: userInfo?.profileImage,
        country: userInfo?.country,
      };
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '유저 정보 조회 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 프로젝트 유저 정보 조회
   * @description: task server에서 유저 정보를 조회합니다.
   */
  public async findProjectOneInternal(
    user: User,
  ): Promise<string[]> {
    const projectMemberList = await this.projectMemberRepository.find({
      where: { userId: Equal(user.userId), deletedDate: null },
      relations: ['userId'],
    });

    if (!projectMemberList || projectMemberList.length === 0) {
      throw new NotFoundException('유저 정보가 없습니다.');
    }

    return projectMemberList.map(pm => pm.projectMemberUid);
  }
}
