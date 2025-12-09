// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import SystemService from '../service/system.service';
import {
  RequestSystemUpdateThemeDto,
  SystemAlarmDto,
  SystemFaqDto,
  SystemLanguageDto,
  SystemThemeDto,
} from 'common-nestjs';
import { RequestSystemUpdateAlarmDto } from 'common-nestjs';
import { RequestSystemUpdateLanguageDto } from 'common-nestjs';
import User from '../../user/domain/user.entity';
import { SystemResponseMapper } from '../mapper/system.response.mapper';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/system', version: '1' })
export default class SystemController {
  constructor(private readonly systemService: SystemService) {}

  private responseMapper = new SystemResponseMapper();

  /**
   * 테마 조회
   */
  @MessagePattern('setting.find.theme')
  public async findTheme(user: User): Promise<SystemThemeDto> {
    const setting = await this.systemService.findOneTheme(user);
    return this.responseMapper.toSystemThemeDto(setting);
  }

  /**
   * 테마 수정
   */
  @MessagePattern('setting.update.theme')
  public async updateTheme(
    @Payload()
    data: {
      user: User;
      dto: RequestSystemUpdateThemeDto;
    },
  ): Promise<SystemThemeDto> {
    const setting = await this.systemService.updateTheme(data.user, data.dto);

    return this.responseMapper.toSystemThemeDto(setting);
  }

  /**
   * 푸시알림 조회
   */
  @MessagePattern('setting.find.alarm')
  public async findAlarm(user: User): Promise<SystemAlarmDto> {
    const setting = await this.systemService.findOneAlarm(user);
    return this.responseMapper.toSystemAlarmDto(setting);
  }
  /**
   * 푸시알림 수정
   */
  @MessagePattern('setting.update.alarm')
  public async updateAlarm(
    @Payload()
    data: {
      user: User;
      dto: RequestSystemUpdateAlarmDto;
    },
  ) {
    const setting = await this.systemService.updateAlarm(data.user, data.dto);
    return this.responseMapper.toSystemAlarmDto(setting);
  }

  /**
   * 언어 조회
   */
  @MessagePattern('setting.find.language')
  public async findLanguage(user: User): Promise<SystemLanguageDto> {
    const setting = await this.systemService.findOneLanguage(user);
    return this.responseMapper.toSystemLanguageDto(setting);
  }

  /**
   * 언어 수정
   */
  @MessagePattern('setting.update.language')
  public async updateLanguage(
    @Payload()
    data: {
      user: User;
      dto: RequestSystemUpdateLanguageDto;
    },
  ) {
    const setting = await this.systemService.updateLanguage(
      data.user,
      data.dto,
    );
    return this.responseMapper.toSystemLanguageDto(setting);
  }
  /**
   * FAQ 리스트 조회
   */
  @MessagePattern('setting.find.all.faq')
  public async findAllFaq(user: User): Promise<SystemFaqDto[]> {
    return await this.systemService.findAllFaq(user)
  }

  /**
   * 최신 버전 조회
   */
  @MessagePattern('setting.find.latestversion')
  public async findLatestVersion(user: User) {}
}
