// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { RequestProfileBasicUpdateDto } from './profile.basic.update.dto';
import { RequestCareerUpdateDto } from './career.update.dto';
import { RequestProfileStackUpdateDto } from './profile.stack.update.dto';
import { RequestAwardsUpdateDto } from './awards.update.dto';
import { RequestCertificatesUpdateDto } from './certificates.update.dto';
import { RequestActivityUpdateDto } from './activity.update.dto';
import { RequestProfileUrlUpdateDto } from './profile.url.update.dto';
import { Type } from 'class-transformer';

export class RequestProfileUpdateDto extends RequestProfileBasicUpdateDto {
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
    type: [RequestCareerUpdateDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestCareerUpdateDto)
  careers: RequestCareerUpdateDto[];

  @ApiProperty({
    description: '사용자 스택 정보 목록',
    type: [RequestProfileStackUpdateDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestProfileStackUpdateDto)
  stacks: RequestProfileStackUpdateDto[];

  @ApiProperty({
    description: '사용자 수상 정보 목록',
    type: [RequestAwardsUpdateDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestAwardsUpdateDto)
  awards: RequestAwardsUpdateDto[];

  @ApiProperty({
    description: '사용자 자격증 정보 목록',
    type: [RequestCertificatesUpdateDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestCertificatesUpdateDto)
  certificates: RequestCertificatesUpdateDto[];

  @ApiProperty({
    description: '사용자 자격증 정보 목록',
    type: [RequestActivityUpdateDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestActivityUpdateDto)
  activityHistories: RequestActivityUpdateDto[];

  @ApiProperty({
    example: ['새로운 사람들과 협업', '깔끔한 코딩'],
    description: '관심분야',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  addInterested: string[];

  @ApiProperty({
    example: [1, 2],
    description: '삭제할 관심분야 ID 목록',
    required: false,
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  delInterested?: number[];

  @ApiProperty({
    description: 'url 정보 목록',
    type: [RequestProfileUrlUpdateDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestProfileUrlUpdateDto)
  urls: RequestProfileUrlUpdateDto[];
}
