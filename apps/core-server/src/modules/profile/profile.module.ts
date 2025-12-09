// ** Nest Imports
import { forwardRef, Module } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import ProfileService from './service/profile.service';
import ProfileController from './controller/profile.controller';
import ActivityHistory from './domain/activity-history.entity';
import Awards from './domain/awards.entity';
import Career from './domain/career.entity';
import Certificate from './domain/certificate.entity';
import Interested from './domain/interested.entity';
import ProfilePosition from './domain/profile-position.entity';
import ProfileStack from './domain/profile-stack.entity';
import ProfileUrl from './domain/profile-url.entity';
import Profile from './domain/profile.entity';
import ActivityHistoryRepository from './repository/activity-history.repository';
import AwardsRepository from './repository/awards.repository';
import CareerRepository from './repository/career.repository';
import CertificateRepository from './repository/certificate.repository';
import InterestedRepository from './repository/interested.repository';
import ProfilePositionRepository from './repository/profile-position.repository';
import ProfileStackRepository from './repository/profile-stack.repository';
import ProfileUrlRepository from './repository/profile-url.repository';
import ProfileRepository from './repository/profile.repository';
import UserModule from '../user/user.module';
import StackModule from '../stack/stack.module';
import ProfileSearchKeyword from './domain/profile.search.entity';
import profileSearchKeywordRepository from './repository/profile.search.repository';
import ProjectModule from '../project/project.module';
import InteractionModule from '../interaction/interaction.module';
import ProfileCommandService from './service/profile.helper.service';
import SearchModule from '../search/search.module';
import ProfileStayTime from './domain/profile.stay.time.entity';
import ProfileStayTimeRepository from './repository/profile.stay.time.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ActivityHistory,
      Awards,
      Career,
      Certificate,
      Interested,
      ProfilePosition,
      ProfileStack,
      ProfileUrl,
      Profile,
      ProfileSearchKeyword,
      ProfileStayTime,
    ]),
    TypeOrmExModule.forCustomRepository([
      ActivityHistoryRepository,
      AwardsRepository,
      CareerRepository,
      CertificateRepository,
      InterestedRepository,
      ProfilePositionRepository,
      ProfileStackRepository,
      ProfileUrlRepository,
      ProfileRepository,
      profileSearchKeywordRepository,
      ProfileStayTimeRepository,
    ]),
    forwardRef(() => UserModule),
    forwardRef(() => ProjectModule),
    forwardRef(() => InteractionModule),
    forwardRef(() => SearchModule),
    StackModule,
  ],
  exports: [ProfileService, ProfileCommandService, TypeOrmExModule],
  controllers: [ProfileController],
  providers: [ProfileService, ProfileCommandService],
})
export default class ProfileModule {}
