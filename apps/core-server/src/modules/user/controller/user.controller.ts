// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import UserService from '../service/user.service';

// ** Swagger Imports
import { ApiResponse, ApiTags } from '@nestjs/swagger';

// ** Utils Imports

// ** Response Imports
import { createServerExceptionResponse, createUnauthorizedResponse } from 'common-nestjs';
import { RequestUserSaveDto } from 'common-nestjs';
import { RequestUserUpdateDto } from 'common-nestjs';
import { RequestUserLoginDto } from 'common-nestjs';
import { RequestSendVerificationCodeDto } from 'common-nestjs';
import { RequestVerifyCodeDto } from 'common-nestjs';
import { RequestUserPasswordDto } from 'common-nestjs';
import { RequestUserValidatePasswordDto } from 'common-nestjs';
import User from '../domain/user.entity';

@ApiTags('User')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/user', version: '1' })
export default class UserController {
  constructor(private readonly userService: UserService) {}

  @MessagePattern('user.login')
  public async login(data: RequestUserLoginDto): Promise<User> {
    return await this.userService.login(data);
  }

  @MessagePattern('user.google.login')
  public async googleLogin(data: RequestUserLoginDto): Promise<User> {
    return await this.userService.login(data);
  }

  @MessagePattern('user.save')
  public async save(data: RequestUserSaveDto): Promise<User> {
    return await this.userService.save(data);
  }

  /**
   * 로그아웃
   */
  @MessagePattern('user.logout')
  public async logout(user: User) {}

  /**
   * 개인정보 수정
   */
  @MessagePattern('user.update')
  public async update(data: RequestUserUpdateDto) {}

  /**
   * 비밀번호 변경
   */
  @MessagePattern('user.update.password')
  public async updatePassword(data: RequestUserPasswordDto) {}

  /**
   * 회원탈퇴
   */
  @MessagePattern('user.softdelete')
  public async softDelete(user: User) {}

  /**
   * 이메일 인증번호 발송
   */
  @MessagePattern('user.send.verification.code')
  public async sendVerificationCode(data: RequestSendVerificationCodeDto) {}

  /**
   * 인증번호 검증
   */
  @MessagePattern('user.verify.code')
  public async verifyCode(data: RequestVerifyCodeDto) {}

  /**
   * 포트폴리오 공개여부 수정
   */
  @MessagePattern('user.update.isportfolio')
  public async updateIsPortfolio(user: User) {}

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
  ) {}
}
