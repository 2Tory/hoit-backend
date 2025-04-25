// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Awards from "../domain/awards.entity";

@CustomRepository(Awards)
export default class AwardsRepository extends Repository<Awards>{}