import { BaseEntity } from 'typeorm';
export default abstract class BaseTimeEntity extends BaseEntity {
    createdDate: Date;
    modifiedDate: Date;
}
