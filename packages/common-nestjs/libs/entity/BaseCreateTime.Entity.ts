// ** Typeorm Imports
import { BaseEntity, CreateDateColumn } from 'typeorm';

export abstract class BaseCreateTimeEntity extends BaseEntity {
  @CreateDateColumn({ name: 'created_date', nullable: false })
  createdDate: Date;
}
