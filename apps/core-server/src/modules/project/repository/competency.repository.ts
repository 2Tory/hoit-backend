// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Competency from "../domain/competency.entity";

@CustomRepository(Competency)
export default class CompetencyRepository extends Repository<Competency>{}