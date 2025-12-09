import { SystemFaqDto } from './../../../../node_modules/common-nestjs/libs/response/core/system/system.faq.dto';
// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';
import { Equal } from 'typeorm';

// ** Custom Module Imports
import NotificationRepository from '../repository/system.notification.repository';
import SettingRepository from '../repository/system.setting.repository';
import Setting from '../domain/system.setting.entity';
import User from '../../user/domain/user.entity';
import { SystemMapper } from '../mapper/system.mapper';
import {
  BadRequestException,
  ExitReasonType,
  InternalServerErrorException,
  NotFoundException,
  RequestSystemUpdateAlarmDto,
  RequestSystemUpdateLanguageDto,
  SystemAlarmDto,
} from 'common-nestjs';

// ** Utils Imports

// ** Dto Imports
import { RequestSystemUpdateThemeDto } from 'common-nestjs';
import { Transactional } from 'typeorm-transactional';
import FaqRepository from '../repository/system.faq.repository';
import { SystemResponseMapper } from '../mapper/system.response.mapper';

@Injectable()
export default class SystemService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
    private readonly settingRepository: SettingRepository,
    private readonly faqRepository: FaqRepository,
  ) {}

  private logger = new Logger(SystemService.name);
  private mapper = new SystemMapper();
  private responseMapper = new SystemResponseMapper();

  /**
   * 기본 세팅 저장
   * @description: 유저의 기본 세팅을 저장합니다.
   */
  @Transactional()
  public async save(user: User): Promise<Setting> {
    try {
      const system = this.mapper.toEntityDefaultSystem(user);
      return await this.settingRepository.save(system);
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        `기본 세팅 정보 저장 중 문제가 발생했습니다`,
      );
    }
  }

  /**
   * 유저 테마 정보 조회
   * @description: 유저의 테마 정보를 조회합니다.
   */
  public async findOneTheme(user: User): Promise<Setting> {
    const setting = await this.settingRepository.findOneThemeByUserId(user);
    if (!setting)
      throw new NotFoundException('사용자의 테마 정보가 존재하지 않습니다.');

    return setting;
  }

  /**
   * 유저 테마 정보 수정
   * @description: 유저의 테마 정보를 수정합니다.
   */
  @Transactional()
  public async updateTheme(
    user: User,
    dto: RequestSystemUpdateThemeDto,
  ): Promise<Setting> {
    try {
      const setting = await this.findOneTheme(user);

      if (dto.settingId && dto.settingId !== setting.settingId) {
        throw new BadRequestException(
          '요청의 설정 ID가 사용자 설정과 일치하지 않습니다.',
        );
      }
      Object.assign(setting, {
        theme: dto.theme,
        fontSize: dto.fontSize,
      });

      return await this.settingRepository.save(setting);
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException(
        `유저 테마 수정 중 문제가 발생했습니다`,
      );
    }
  }

  /**
   * 유저 알림 정보 조회
   * @description: 유저의 알림 정보를 조회합니다.
   */
  public async findOneAlarm(user: User): Promise<Setting> {
    const setting = await this.settingRepository.findOneAlarmByUserId(user);
    if (!setting)
      throw new NotFoundException('사용자의 알림 정보가 존재하지 않습니다.');

    return setting;
  }

  /**
   * 유저 알림 정보 수정
   * @description: 유저의 알림 정보를 수정합니다.
   */
  @Transactional()
  public async updateAlarm(
    user: User,
    dto: RequestSystemUpdateAlarmDto,
  ): Promise<Setting> {
    try {
      const setting = await this.findOneAlarm(user);

      if (dto.settingId && dto.settingId !== setting.settingId) {
        throw new BadRequestException(
          '요청의 설정 ID가 사용자 설정과 일치하지 않습니다.',
        );
      }

      Object.assign(setting, {
        chat: dto.chat,
        requestSent: dto.requestSent,
        requestReceived: dto.requestReceived,
        recommendedProject: dto.recommendedProject,
      });

      return await this.settingRepository.save(setting);
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException(
        `유저 알림 수정 중 문제가 발생했습니다`,
      );
    }
  }

  /**
   * 유저 언어 정보 조회
   * @description: 유저의 언어 정보를 조회합니다.
   */
  public async findOneLanguage(user: User): Promise<Setting> {
    const setting = await this.settingRepository.findOneLanguageByUserId(user);
    if (!setting)
      throw new NotFoundException('사용자의 언어 정보가 존재하지 않습니다.');

    return setting;
  }

  /**
   * 유저 언어 정보 수정
   * @description: 유저의 언어 정보를 수정합니다.
   */
  @Transactional()
  public async updateLanguage(
    user: User,
    dto: RequestSystemUpdateLanguageDto,
  ): Promise<Setting> {
    try {
      const setting = await this.findOneLanguage(user);

      if (dto.settingId && dto.settingId !== setting.settingId) {
        throw new BadRequestException(
          '요청의 설정 ID가 사용자 설정과 일치하지 않습니다.',
        );
      }

      Object.assign(setting, {
        language: dto.language,
      });

      return await this.settingRepository.save(setting);
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException(
        `유저 언어 수정 중 문제가 발생했습니다`,
      );
    }
  }
  public async findAllFaq(user: User): Promise<SystemFaqDto[]> {
    const faq = await this.faqRepository.find({ where: { deletedDate: null } });
    return this.responseMapper.toSystemFaqDto(faq);
  }

  /**
   * 회원 탈퇴 시, 세팅정보 및 알림정보 삭제
   * @param userId 회원 ID
   */
  @Transactional()
  public async softDeleteAll(userId: number): Promise<void> {
    try {
      await this.settingRepository.softDeleteWithUpdate(userId);
      await this.notificationRepository.softDeleteWithUpdate(userId);
    } catch (error) {
      throw new InternalServerErrorException(
        '회원 기본 세팅 정보 및 알림 정보 삭제 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 탈퇴 사유 업데이트
   * @description: 사용자의 탈퇴 사유를 업데이트합니다.
   */
  @Transactional()
  public async updateExitReason(
    userId: number,
    exitReason: ExitReasonType,
  ): Promise<void> {
    try {
      await this.settingRepository.update(
        { userId: Equal(userId), isDeleted: false },
        { exitReason },
      );
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        `탈퇴 사유 업데이트 중 문제가 발생했습니다`,
      );
    }
  }
}
