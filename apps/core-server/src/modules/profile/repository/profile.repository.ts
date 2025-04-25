// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Profile from "../domain/profile.entity";

@CustomRepository(Profile)
export default class ProfileRepository extends Repository<Profile>{}