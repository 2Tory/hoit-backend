import { GenderType } from '../../../enum/user/gender-type.enum';

export class UserInternalResponseDto {
  userId: number;
  userUid: string;
  name: string;
  email: string;
  phoneNumber: string;
  birth: Date;
  gender: GenderType;
  profileImage: string;
  country: string;
}
