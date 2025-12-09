// ** Typeorm Imports
import { Equal, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Certificate from '../domain/certificate.entity';

@CustomRepository(Certificate)
export default class CertificateRepository extends Repository<Certificate> {
  public async softDeleteWithUpdate(profileId: number, certificateId?: number): Promise<void> {
    const whereCondition: any = { profileId: Equal(profileId), isDeleted: false };
    if (certificateId) whereCondition.careerId = certificateId;
    await this.update(whereCondition, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }
}
