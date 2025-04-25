// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import ProfileStack from "../domain/profile-stack.entity";

@CustomRepository(ProfileStack)
export default class ProfileStackRepository extends Repository<ProfileStack>{}