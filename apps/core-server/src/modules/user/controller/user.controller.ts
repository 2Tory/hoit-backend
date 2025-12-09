// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import UserService from '../service/user.service';

// ** Swagger Imports
import { ApiResponse, ApiTags } from '@nestjs/swagger';

// ** Utils Imports

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse, ProjectInternalResponseDto,
  RequestGoogleLoginDto,
  RequestUserDeleteDto,
  UserInfoDto,
  UserInternalResponseDto,
  UserSpecDto,
} from 'common-nestjs';
import { RequestUserSaveDto } from 'common-nestjs';
import { RequestUserUpdateDto } from 'common-nestjs';
import { RequestUserLoginDto } from 'common-nestjs';
import { RequestSendVerificationCodeDto } from 'common-nestjs';
import { RequestVerifyCodeDto } from 'common-nestjs';
import { RequestUserPasswordDto } from 'common-nestjs';
import { RequestUserValidatePasswordDto } from 'common-nestjs';
import User from '../domain/user.entity';
import { RequestIsPortfolioDto } from 'common-nestjs';
import AccountLocal from '../domain/account-local.entity';
import AccountGoogle from '../domain/account-google.entity';

@ApiTags('User')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/user', version: '1' })
export default class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * 로그인
   */
  @MessagePattern('user.login')
  public async login(
    @Payload() data: RequestUserLoginDto,
  ): Promise<AccountLocal> {
    return await this.userService.login(data);
  }

  /**
   * 구글 로그인
   */
  @MessagePattern('user.google.login')
  public async googleLogin(
    @Payload() data: RequestGoogleLoginDto,
  ): Promise<AccountGoogle> {
    return await this.userService.googleLogin(data);
  }

  /**
   * 회원가입
   */
  @MessagePattern('user.save')
  public async save(@Payload() data: RequestUserSaveDto): Promise<User> {
    return await this.userService.save(data);
  }

  /**
   * 이메일 인증번호 발송
   */
  @MessagePattern('user.send.verification.code')
  public async sendVerificationCode(
    @Payload() data: RequestSendVerificationCodeDto,
  ) {
    return await this.userService.sendEmailCode(data);
  }

  /**
   * 인증번호 검증
   */
  @MessagePattern('user.verify.code')
  public async verifyCode(@Payload() data: RequestVerifyCodeDto) {
    return await this.userService.verifyEmailCode(data);
  }

  /**
   * 비밀번호 변경
   */
  @MessagePattern('user.update.password')
  public async updatePassword(
    @Payload() data: { user: User | undefined; dto: RequestUserPasswordDto },
  ) {
    return await this.userService.updatePassword(data.user, data.dto);
  }

  /**
   * 개인정보 수정
   */
  @MessagePattern('user.update')
  public async update(
    @Payload() data: { user: User; dto: RequestUserUpdateDto },
  ): Promise<User> {
    return await this.userService.update(data.user, data.dto);
  }

  /**
   * 회원탈퇴
   */
  @MessagePattern('user.soft.delete')
  public async softDelete(
    @Payload() data: { user: User; dto: RequestUserDeleteDto },
  ): Promise<void> {
    await this.userService.softDelete(data.user, data.dto);
  }

  /**
   * 포트폴리오 공개여부 수정
   */
  @MessagePattern('user.update.is.portfolio')
  public async updateIsPortfolio(
    @Payload()
    data: {
      user: User;
      dto: RequestIsPortfolioDto;
    },
  ): Promise<void> {
    await this.userService.updateIsPortfolio(data.user, data.dto);
  }

  /**
   * 비밀번호 확인
   */
  @MessagePattern('user.validate.password')
  public async validatePassword(
    @Payload()
    data: {
      user: User;
      dto: RequestUserValidatePasswordDto;
    },
  ) {
    return await this.userService.validatePassword(data.user, data.dto);
  }

  /**
   * 개인정보 조회
   */
  @MessagePattern('user.find.one')
  public async findOne(user: User): Promise<UserInfoDto> {
    return await this.userService.findOne(user);
  }

  /**
   * 유저 스펙 조회
   */
  @MessagePattern('user.spec')
  public async findOneSpec(@Payload() user: User): Promise<UserSpecDto> {
    return await this.userService.findOneSpec(user);
  }

  /**
   * 유저 정보 조회
   */
  @MessagePattern('user.find.one.internal')
  public async findOneInternal(
    @Payload() data: User,
  ): Promise<UserInternalResponseDto> {
    return await this.userService.findOneInternal(data);
  }

  /**
   * 프로젝트 유저 정보 조회
   */
  @MessagePattern('user.find.project.one.internal')
  public async findProjectOneInternal(
    @Payload() data: User,
  ): Promise<string[]> {
    return await this.userService.findProjectOneInternal(data);
  }
}
