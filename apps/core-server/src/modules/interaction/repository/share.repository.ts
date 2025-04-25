// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Share from "../domain/share.entity";

@CustomRepository(Share)
export default class ShareRepository extends Repository<Share>{}