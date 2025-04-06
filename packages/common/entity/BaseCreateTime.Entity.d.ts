import { BaseEntity } from 'typeorm';
export default abstract class BaseCreateTimeEntity extends BaseEntity {
    createdDate: Date;
}
