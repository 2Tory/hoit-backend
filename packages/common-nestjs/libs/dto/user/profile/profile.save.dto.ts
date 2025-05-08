// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum, dto Imports
import { RequestProfileBasicSaveDto } from './profile.basic.save.dto';
import { RequestUrlSaveDto } from './url.save.dto';
import { RequestActivitySaveDto } from './activity.save.dto';
import { RequestCertificatesSaveDto } from './certificates.save.dto';
import { RequestAwardsSaveDto } from './awards.save.dto';
import { RequestStackSaveDto } from './stack.save.dto';
import { RequestExperienceSaveDto } from './experience.save.dto';

// ** Pipe Imports
import { IsArray, IsNumber, IsOptional, IsString, Length } from 'class-validator';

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
    example: [1, 2],
    description: '삭제할 포지션 ID 목록',
    required: false,
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  delPositionIds?: number[];

  @ApiProperty({
    description: '사용자 경력 정보 목록',
    type: [RequestExperienceSaveDto],
  })
  @IsArray()
  experiences: RequestExperienceSaveDto[];

  @ApiProperty({
    description: '사용자 스택 정보 목록',
    type: [RequestStackSaveDto],
  })
  @IsArray()
  stacks: RequestStackSaveDto[];

  @ApiProperty({
    description: '사용자 수상 정보 목록',
    type: [RequestAwardsSaveDto],
  })
  @IsArray()
  awards: RequestAwardsSaveDto[];

  @ApiProperty({
    description: '사용자 자격증 정보 목록',
    type: [RequestCertificatesSaveDto],
  })
  @IsArray()
  certificates: RequestCertificatesSaveDto[];

  @ApiProperty({
    description: '사용자 자격증 정보 목록',
    type: [RequestActivitySaveDto],
  })
  @IsArray()
  activityHistories: RequestActivitySaveDto[];

  @ApiProperty({
    example: ['새로운 사람들과 협업', '깔끔한 코딩'],
    description: '관심분야',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  interested: string[];

  @ApiProperty({
    description: 'url 정보 목록',
    type: [RequestUrlSaveDto],
  })
  @IsArray()
  urls: RequestUrlSaveDto[];
}
