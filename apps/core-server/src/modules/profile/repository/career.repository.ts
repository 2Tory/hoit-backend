// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Career from "../domain/career.entity";

@CustomRepository(Career)
export default class CareerRepository extends Repository<Career>{}