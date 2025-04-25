// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Certificate from "../domain/certificate.entity";

@CustomRepository(Certificate)
export default class CertificateRepository extends Repository<Certificate>{}