// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Interested from "../domain/interested.entity";

@CustomRepository(Interested)
export default class InterestedRepository extends Repository<Interested>{}