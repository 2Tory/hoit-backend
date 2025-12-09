// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Enum, Entity Imports

// ** Pipe Imports
import { Expose } from 'class-transformer';
import { ProfileStatus } from '../../../enum/profile/profile.status.enum';


export class BaseProfileDto {
  @ApiProperty({ example: 1, description: '프로필 ID' })
  @Expose()
  profileId: number;

  @ApiProperty({ example: 1, description: '유저 ID' })
  @Expose()
  userId: number;

  @ApiProperty({ example: '김프로필', description: '유저명' })
  @Expose()
  name: string;

  @ApiProperty({ example: '김프로필의 프로필입니다', description: '프로필 제목' })
  @Expose()
  profileTitle: string;

  @ApiProperty({
    example: [ProfileStatus.FREELANCER, ProfileStatus.STUDENT],
    description: '신분',
  })
  @Expose()
  status: ProfileStatus[];

  @ApiProperty({
    example: ['자바', 'R', 'python'],
    description: '스택 리스트',
  })
  @Expose()
  stacks: string[];
}
