// ** Dto, Enum, Entity Imports
import {
  RequestActivitySaveDto,
  RequestAwardsSaveDto,
  RequestCertificatesSaveDto,
  RequestCareerSaveDto,
  RequestProfileSaveDto,
  RequestProfileUrlSaveDto,
  RequestProfileUpdateDto,
  RequestCareerUpdateDto,
  RequestProfileStackUpdateDto,
  RequestAwardsUpdateDto,
  RequestCertificatesUpdateDto,
  RequestActivityUpdateDto,
  RequestProfileUrlUpdateDto,
  ProfileLevel,
} from 'common-nestjs';
import Profile from '../domain/profile.entity';
import User from '../../user/domain/user.entity';
import ProfilePosition from '../domain/profile-position.entity';
import Career from '../domain/career.entity';
import ProfileStack from '../domain/profile-stack.entity';
import Awards from '../domain/awards.entity';
import Certificate from '../domain/certificate.entity';
import ActivityHistory from '../domain/activity-history.entity';
import Interested from '../domain/interested.entity';
import ProfileUrl from '../domain/profile-url.entity';
import { plainToInstance } from 'class-transformer';
import Stack from '../../stack/domain/stack.entity';
import ProfileSearchKeyword from '../domain/profile.search.entity';

export class ProfileMapper {
  public toEntityFromUpdateImageOnly(
    profile: Profile,
    dto: RequestProfileSaveDto,
  ): Profile {
    return new Profile({
      profileId: profile.profileId,
      userId: profile.userId,
      profileTitle: dto.profileTitle,
      profileImage: dto.profileImage ?? profile.profileImage,
      status: dto.status,
      detail: dto.detail,
      video: dto.video,
      badge: dto.careers && dto.careers.length > 0,
    });
  }

  public toEntityFromSaveProfile(
    user: User,
    dto: RequestProfileSaveDto,
  ): Profile {
    return new Profile({
      userId: user,
      profileTitle: dto.profileTitle,
      profileImage: dto.profileImage,
      status: dto.status,
      detail: dto.detail,
      video: dto.video,
      badge: dto.careers && dto.careers.length > 0,
    });
  }

  public toEntityFromUpdateProfile(
    profile: Profile,
    dto: RequestProfileUpdateDto,
  ): Profile {
    return new Profile({
      profileId: profile.profileId,
      userId: profile.userId,
      profileTitle: dto.profileTitle,
      profileImage: dto.profileImage,
      status: dto.status,
      detail: dto.detail,
      video: dto.video,
      badge: dto.careers?.some((exp) => exp.isDeleted === false) ?? false,
    });
  }

  public toEntityFromSaveProfilePosition(
    profile: Profile,
    position: string,
  ): ProfilePosition {
    return new ProfilePosition({
      profileId: profile,
      position: position,
    });
  }

  public toEntityFromSaveCareer(
    profile: Profile,
    dto: RequestCareerSaveDto,
  ): Career {
    return new Career({
      profile: profile,
      company: dto.company,
      startCareer: dto.startCareer,
      endCareer: dto.endCareer,
      status: dto.employmentStatus,
    });
  }

  public toEntityFromUpdateCareer(
    profile: Profile,
    dto: RequestCareerUpdateDto,
  ): Career {
    return new Career({
      careerId: dto.careerId,
      profile: profile,
      company: dto.company,
      startCareer: dto.startCareer,
      endCareer: dto.endCareer,
      status: dto.employmentStatus,
      isDeleted: dto.isDeleted,
    });
  }

  public toEntityFromSaveProfileStack(
    profile: Profile,
    stack: Stack,
    level: ProfileLevel,
  ): ProfileStack {
    return new ProfileStack({ profileId: profile, stack, level });
  }

  public toEntityFromUpdateProfileStack(
    profile: Profile,
    stack: Stack,
    dto: RequestProfileStackUpdateDto,
  ): ProfileStack {
    return new ProfileStack({
      profileId: profile,
      stack,
      level: dto.level,
      isDeleted: dto.isDeleted ?? false,
    });
  }

  public toEntityFromSaveAwards(
    profile: Profile,
    dto: RequestAwardsSaveDto,
  ): Awards {
    return new Awards({
      profileId: profile,
      awards: dto.awards,
      awardsDate: dto.awardsDate,
      awardsDetail: dto.awardsDetail,
      awardsOrganization: dto.awardsOrganization,
    });
  }

  public toEntityFromUpdateAwards(
    profile: Profile,
    dto: RequestAwardsUpdateDto,
  ): Awards {
    return new Awards({
      awardsId: dto.awardsId,
      profileId: profile,
      awards: dto.awards,
      awardsDate: dto.awardsDate,
      awardsDetail: dto.awardsDetail,
      awardsOrganization: dto.awardsOrganization,
      isDeleted: dto.isDeleted,
    });
  }

  public toEntityFromSaveCertificates(
    profile: Profile,
    dto: RequestCertificatesSaveDto,
  ): Certificate {
    return new Certificate({
      profileId: profile,
      acquisitionDate: dto.acquisitionDate,
      certificateName: dto.certificateName,
    });
  }

  public toEntityFromUpdateCertificates(
    profile: Profile,
    dto: RequestCertificatesUpdateDto,
  ): Certificate {
    return new Certificate({
      profileId: profile,
      certificateId: dto.certificateId,
      acquisitionDate: dto.acquisitionDate,
      certificateName: dto.certificateName,
      isDeleted: dto.isDeleted,
    });
  }

  public toEntityFromSaveActivityHistory(
    profile: Profile,
    dto: RequestActivitySaveDto,
  ): ActivityHistory {
    return new ActivityHistory({
      profile: profile,
      activityName: dto.activityName,
      activityDetail: dto.activityDetail,
      startActivityPeriod: dto.startActivityPeriod,
      endActivityPeriod: dto.endActivityPeriod,
      relatedOrganizations: dto.relatedOrganizations,
    });
  }

  public toEntityFromUpdateActivityHistory(
    profile: Profile,
    dto: RequestActivityUpdateDto,
  ): ActivityHistory {
    return new ActivityHistory({
      profile: profile,
      activityHistoryId: dto.activityHistoryId,
      activityName: dto.activityName,
      activityDetail: dto.activityDetail,
      startActivityPeriod: dto.startActivityPeriod,
      endActivityPeriod: dto.endActivityPeriod,
      relatedOrganizations: dto.relatedOrganizations,
      isDeleted: dto.isDeleted,
    });
  }

  public toEntityFromSaveProfileInterested(
    profile: Profile,
    field: string,
  ): Interested {
    return new Interested({
      profileId: profile,
      field: field,
    });
  }

  public toEntityFromSaveProfileUrls(
    profile: Profile,
    dto: RequestProfileUrlSaveDto,
  ): ProfileUrl {
    return new ProfileUrl({
      profileId: profile,
      profileUrl: dto.profileUrl,
      profileUrlName: dto.profileUrlName,
    });
  }

  public toEntityFromUpdateProfileUrls(
    profile: Profile,
    dto: RequestProfileUrlUpdateDto,
  ): ProfileUrl {
    return new ProfileUrl({
      profileId: profile,
      profileUrlId: dto.profileUrlId,
      profileUrl: dto.profileUrl,
      profileUrlName: dto.profileUrlName,
      isDeleted: dto.isDeleted,
    });
  }

  public toEntityFromKeyword(
    userId: number,
    keyword: string,
  ): ProfileSearchKeyword {
    return plainToInstance(ProfileSearchKeyword, { userId, keyword });
  }
}
