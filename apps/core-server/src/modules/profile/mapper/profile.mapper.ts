// ** Dto, Enum, Entity Imports
import {
  RequestActivitySaveDto,
  RequestAwardsSaveDto,
  RequestCertificatesSaveDto,
  RequestExperienceSaveDto,
  RequestIsPortfolioDto,
  RequestProfileBasicSaveDto,
  RequestProfileSaveDto,
  RequestProfileStackSaveDto,
  RequestUserUpdateDto,
  RequestProfileUrlSaveDto,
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

export class ProfileMapper {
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
      badge: dto.experiences && dto.experiences.length > 0,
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
    dto: RequestExperienceSaveDto,
  ): Career {
    return new Career({
      profile: profile,
      company: dto.company,
      startCareer: dto.startCareer,
      endCareer: dto.endCareer,
      status: dto.employmentStatus,
    });
  }

  public toEntityFromSaveProfileStack(
    profile: Profile,
    dto: RequestProfileStackSaveDto,
  ): ProfileStack {
    return new ProfileStack({
      profileId: profile,
      level: dto.level,
      stack: dto.stack,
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

  public toEntityFromSaveActivityHistory(
    profile: Profile, dto: RequestActivitySaveDto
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

  public toEntityFromSaveProfileInterested(
    profile: Profile, field: string
  ): Interested {
    return new Interested({
      profileId: profile,
      field: field
    })
  }

  public toEntityFromSaveProfileUrls(
    profile: Profile, dto: RequestProfileUrlSaveDto
  ): ProfileUrl {
    return new ProfileUrl({
      profileId: profile,
      profileUrl: dto.profileUrl,
      profileUrlName: dto.profileUrlName
    })
  }
}
