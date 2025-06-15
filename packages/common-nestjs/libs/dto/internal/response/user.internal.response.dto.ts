import { GenderType } from '../../../enum/user/gender-type.enum';

export class UserInternalResponseDto {
  name: string;
  email: string;
  phoneNumber: string;
  birth: Date;
  gender: GenderType;
  profileImage: string;
  country: string;
}
