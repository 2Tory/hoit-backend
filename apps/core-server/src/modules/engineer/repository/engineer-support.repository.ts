// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import EngineerSupport from "../domain/engineer-support.entity";

@CustomRepository(EngineerSupport)
export default class EngineerSupportRepository extends Repository<EngineerSupport>{}