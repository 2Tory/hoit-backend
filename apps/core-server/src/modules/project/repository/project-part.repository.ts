// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Part from "../domain/part.entity";

@CustomRepository(Part)
export default class ProjectPartRepository extends Repository<Part>{}