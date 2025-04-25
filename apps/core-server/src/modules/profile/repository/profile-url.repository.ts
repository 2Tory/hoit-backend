// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import ProfileUrl from "../domain/profile-url.entity";

@CustomRepository(ProfileUrl)
export default class ProfileUrlRepository extends Repository<ProfileUrl>{}