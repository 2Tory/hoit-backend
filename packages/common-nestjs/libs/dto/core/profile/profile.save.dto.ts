// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum, dto Imports
import { RequestProfileBasicSaveDto } from './profile.basic.save.dto';
import { RequestProfileUrlSaveDto } from './profile.url.save.dto';
import { RequestActivitySaveDto } from './activity.save.dto';
import { RequestCertificatesSaveDto } from './certificates.save.dto';
import { RequestAwardsSaveDto } from './awards.save.dto';
import { RequestProfileStackSaveDto } from './profile.stack.save.dto';
import { RequestCareerSaveDto } from './career.save.dto'; 

// ** Pipe Imports
import { IsArray, IsOptional, IsString, Length } from 'class-validator';

export class RequestProfileSaveDto extends RequestProfileBasicSaveDto {
  @ApiProperty({
    example: ['백엔드 개발', '기획'],
    description: '추가할 포지션 배열',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  addPositions: string[];

  @ApiProperty({
    description: '사용자 경력 정보 목록',
    type: [RequestCareerSaveDto],
    required: false,
  })
  @IsArray()
  @IsOptional()
  careers: RequestCareerSaveDto[];

  @ApiProperty({
    description: '사용자 스택 정보 목록',
    type: [RequestProfileStackSaveDto],
    required: false,
  })
  @IsArray()
  @IsOptional()
  stacks: RequestProfileStackSaveDto[];

  @ApiProperty({
    description: '사용자 수상 정보 목록',
    type: [RequestAwardsSaveDto],
    required: false,
  })
  @IsArray()
  @IsOptional()
  awards: RequestAwardsSaveDto[];

  @ApiProperty({
    description: '사용자 자격증 정보 목록',
    type: [RequestCertificatesSaveDto],
    required: false,
  })
  @IsArray()
  @IsOptional()
  certificates: RequestCertificatesSaveDto[];

  @ApiProperty({
    description: '사용자 자격증 정보 목록',
    type: [RequestActivitySaveDto],
    required: false,
  })
  @IsArray()
  @IsOptional()
  activityHistories: RequestActivitySaveDto[];

  @ApiProperty({
    example: ['새로운 사람들과 협업', '깔끔한 코딩'],
    description: '관심분야',
    type: [String],
    required: false,
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  interested: string[];

  @ApiProperty({
    description: 'url 정보 목록',
    type: [RequestProfileUrlSaveDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  urls: RequestProfileUrlSaveDto[];
}
