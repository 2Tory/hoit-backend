import { CareerResponseDto } from 'common-nestjs/libs/response/core/profile/career.response.dto';
// ** Dto, Enum, Entity Imports
import {
  ProfilePositionResponseDto,
  ActivityResponseDto,
  AwardsResponseDto,
  CertificatesResponseDto,
  InterestedResponseDto,
  ProfileStackResponseDto,
  ProfileUrlResponseDto,
  ProfileDto,
  ProfileSearchKeywordDto,
  SearchKeywordDto,
} from 'common-nestjs';
import Profile from '../domain/profile.entity';
import ProfilePosition from '../domain/profile-position.entity';
import Career from '../domain/career.entity';
import ProfileStack from '../domain/profile-stack.entity';
import Awards from '../domain/awards.entity';
import Certificate from '../domain/certificate.entity';
import ActivityHistory from '../domain/activity-history.entity';
import Interested from '../domain/interested.entity';
import ProfileUrl from '../domain/profile-url.entity';
import { plainToInstance } from 'class-transformer';
import ProfileSearchKeyword from '../domain/profile.search.entity';

export class ProfileResponseMapper {
  public toActivityResponseDto(entity: ActivityHistory): ActivityResponseDto {
    return plainToInstance(ActivityResponseDto, entity, {
      excludeExtraneousValues: true,
    });
  }

  public toAwardsResponseDto(entity: Awards): AwardsResponseDto {
    return plainToInstance(AwardsResponseDto, entity, {
      excludeExtraneousValues: true,
    });
  }

  public toCareerResponseDto(entity: Career): CareerResponseDto {
    return plainToInstance(CareerResponseDto, entity, {
      excludeExtraneousValues: true,
    });
  }

  public toCertificatesResponseDto(
    entity: Certificate,
  ): CertificatesResponseDto {
    return plainToInstance(CertificatesResponseDto, entity, {
      excludeExtraneousValues: true,
    });
  }

  public toInterestedResponseDto(entity: Interested): InterestedResponseDto {
    return plainToInstance(InterestedResponseDto, entity, {
      excludeExtraneousValues: true,
    });
  }

  public toProfilePositionResponseDto(
    entity: ProfilePosition,
  ): ProfilePositionResponseDto {
    return plainToInstance(ProfilePositionResponseDto, entity, {
      excludeExtraneousValues: true,
    });
  }

  public toProfileStackResponseDto(
    entity: ProfileStack,
  ): ProfileStackResponseDto {
    return plainToInstance(
      ProfileStackResponseDto,
      { profileStackId: entity.profileStackId, stack: entity.stack.stackId },
      {
        excludeExtraneousValues: true,
      },
    );
  }

  public toProfileUrlResponseDto(entity: ProfileUrl): ProfileUrlResponseDto {
    return plainToInstance(ProfileUrlResponseDto, entity, {
      excludeExtraneousValues: true,
    });
  }

  public toProfileDto(entity: Profile): ProfileDto {
    const entityData = { ...entity, ...entity.userId };

    const dto = plainToInstance(ProfileDto, entityData, {
      excludeExtraneousValues: true,
    });
    dto.positions =
      entity.profilePositions?.map((p) =>
        this.toProfilePositionResponseDto(p),
      ) ?? [];
    dto.careers = entity.careers?.map((c) => this.toCareerResponseDto(c)) ?? [];
    dto.stacks =
      entity.profileStacks?.map((s) => this.toProfileStackResponseDto(s)) ?? [];
    dto.awards = entity.awards?.map((a) => this.toAwardsResponseDto(a)) ?? [];
    dto.certificates =
      entity.certificates?.map((c) => this.toCertificatesResponseDto(c)) ?? [];
    dto.activityHistories =
      entity.activityHistories?.map((a) => this.toActivityResponseDto(a)) ?? [];
    dto.interested =
      entity.interested?.map((i) => this.toInterestedResponseDto(i)) ?? [];
    dto.urls =
      entity.profileUrls?.map((u) => this.toProfileUrlResponseDto(u)) ?? [];

    return dto;
  }

  public toProfilesDto(entities: Profile[]): ProfileDto[] {
    return entities.map((entity) => {
      const entityData = { ...entity, ...entity.userId };
  
      const dto = plainToInstance(ProfileDto, entityData, {
        excludeExtraneousValues: true,
      });
  
      dto.positions =
        entity.profilePositions?.map((p) =>
          this.toProfilePositionResponseDto(p),
        ) ?? [];
      dto.careers = entity.careers?.map((c) => this.toCareerResponseDto(c)) ?? [];
      dto.stacks =
        entity.profileStacks?.map((s) => this.toProfileStackResponseDto(s)) ?? [];
      dto.awards = entity.awards?.map((a) => this.toAwardsResponseDto(a)) ?? [];
      dto.certificates =
        entity.certificates?.map((c) => this.toCertificatesResponseDto(c)) ?? [];
      dto.activityHistories =
        entity.activityHistories?.map((a) => this.toActivityResponseDto(a)) ?? [];
      dto.interested =
        entity.interested?.map((i) => this.toInterestedResponseDto(i)) ?? [];
      dto.urls =
        entity.profileUrls?.map((u) => this.toProfileUrlResponseDto(u)) ?? [];
  
      return dto;
    });
  }

  public toProfileKeywordDto(entities: ProfileSearchKeyword[][] | ProfileSearchKeyword[], isGlobal: boolean): ProfileSearchKeywordDto[] {
    if(isGlobal){
      const keywords = (entities as ProfileSearchKeyword[]).map((k) => {
        return plainToInstance(SearchKeywordDto, k, {excludeExtraneousValues: true})
      })
      return [plainToInstance(ProfileSearchKeywordDto, { projectId: null, keywords }, { excludeExtraneousValues: true })];
    } else {
      return (entities as ProfileSearchKeyword[][]).map((entity) => {
        const projectId = entity[0].projectId;
  
        const keywords = entity.map((k) =>
          plainToInstance(SearchKeywordDto, k, { excludeExtraneousValues: true }),
        );
  
        return plainToInstance(ProfileSearchKeywordDto, {projectId, keywords}, {excludeExtraneousValues: true})
      })
    }
  }
}
