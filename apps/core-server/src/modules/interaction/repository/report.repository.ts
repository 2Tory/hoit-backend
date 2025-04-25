// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Report from "../domain/report.entity";

@CustomRepository(Report)
export default class ReportRepository extends Repository<Report>{}