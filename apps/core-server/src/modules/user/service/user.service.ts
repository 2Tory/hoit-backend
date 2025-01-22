// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import UserRepository from '../repository/user.repository';

// ** Utils Imports
import { comparePassword, generatePassword } from '@/src/global/util/password';
import Optional from 'node-optional';

// ** enum, dto, entity, types Imports
import {
  BadRequestException,
  NotFoundException,
} from '@/src/global/exception/CustomException';
import RequestUserSaveDto from '../../auth/dto/user.save.dto';
import User from '../domain/user.entity';
import RequestUserLoginDto from '../../auth/dto/user.login.dto';
import { IUserResponse } from '../type';

@Injectable()
export default class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  private logger = new Logger(UserService.name);

  /**
   * 로그인
   * @description 로그인
   */
  public async login(dto: RequestUserLoginDto): Promise<IUserResponse> {
    const user = await this.findOneByEmail(dto.email);
    const passwordValidated = await comparePassword(
      dto.password,
      user.password,
    );

    if (!passwordValidated) {
      throw new BadRequestException('비밀번호가 일치하지 않습니다.');
    }

    return user.toResponse();
  }

  /**
   * 유저 단일 조회
   * @description 이메일로 유저 조회
   */
  public async findOneByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { email } });

    return Optional.of(user).orElseThrow(
      NotFoundException,
      '존재하지 않는 이메일입니다.',
    );
  }

  /**
   * 이메일 중복 체크
   * @description 중복되는 이메일이 있을 경우 BadRequestException 발생
   */
  public async existedByEmail(email: string): Promise<void> {
    const user = await this.userRepository.exists({ where: { email } });

    if (user) {
      throw new BadRequestException('이미 존재하는 이메일입니다.');
    }
  }

  /**
   * 유저 회원가입
   * @description 유저 회원가입
   */
  public async save(dto: RequestUserSaveDto): Promise<void> {
    await this.existedByEmail(dto.email);
    const { password, passwordSalts } = await generatePassword(dto.password);
    await this.userRepository.save(dto.toUser(password, passwordSalts));
  }
}
