// ** Typeorm Imports
import { BaseEntity, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export default abstract class BaseTimeEntity extends BaseEntity {
  @CreateDateColumn({ name: 'created_date', nullable: false })
  createdDate: Date;

  @UpdateDateColumn({ name: 'modified_date', nullable: false })
  modifiedDate: Date;
}
