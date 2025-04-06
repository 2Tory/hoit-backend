// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import UserRepository from '../repository/user.repository';

// ** Utils Imports
import { generatePassword } from '@hoit/common/util/password';
import Optional from 'node-optional';

// ** Dto Imports
import RequestUserSaveDto from '@hoit/common/dto/user/user/user.save.dto';
import User from '../domain/user.entity';
import { BadRequestException, NotFoundException } from '@hoit/common';
import RequestUserLoginDto from '@hoit/common/dto/user/user/user.login.dto';

@Injectable()
export default class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  private logger = new Logger(UserService.name);

  /**
   * 로그인
   * @description: 유저를 로그인합니다.
   */
  public async login(dto: RequestUserLoginDto): Promise<User> {
    const user = await this.findOneByEmail(dto.email);
    await user.validationPassword(dto.password);

    return user;
  }

  /**
   * 유저 저장
   * @description: 유저를 저장합니다.
   */
  public async save(dto: RequestUserSaveDto): Promise<User> {
    await this.existByEmail(dto.email);
    const { password, passwordSalts } = await generatePassword(dto.password);

    return await this.userRepository.save(
      new User(dto.email, password, passwordSalts),
    );
  }

  /**
   * 이메일 중복 체크
   * @description: 이메일 중복 체크를 합니다.
   */
  public async existByEmail(email: string): Promise<void> {
    const user = await this.userRepository.exists({ where: { email } });

    if (user) {
      throw new BadRequestException('user.email.already.exist');
    }
  }

  /**
   * 이메일로 유저 찾기
   * @description: 이메일로 유저를 찾습니다.
   */
  public async findOneByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { email } });

    return Optional.of(user).orElseThrow(
      NotFoundException,
      '유저를 찾을 수 없습니다.',
    );
  }
}
