// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import ProfilePosition from "../domain/profile-position.entity";

@CustomRepository(ProfilePosition)
export default class ProfilePositionRepository extends Repository<ProfilePosition>{}