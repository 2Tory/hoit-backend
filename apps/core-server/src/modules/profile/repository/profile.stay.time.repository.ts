// ** Typeorm Imports
import { CustomRepository } from 'common-nestjs';
import { Equal, Repository } from 'typeorm';

// ** Entity Imports
import ProfileStayTime from '../domain/profile.stay.time.entity';

@CustomRepository(ProfileStayTime)
export default class ProfileStayTimeRepository extends Repository<ProfileStayTime> {}
