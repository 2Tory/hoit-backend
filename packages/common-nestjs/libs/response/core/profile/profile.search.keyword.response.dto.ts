// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

import { ResponseDto } from '../../../types/index';
import { Expose } from 'class-transformer';
import { IsArray } from 'class-validator';

export class SearchKeywordDto {
  @ApiProperty({ example: 'java', description: '검색어' })
  @Expose()
  keyword: string;

  @ApiProperty({ example: '2025-06-10 08:59:59.432691', description: '등록일' })
  @Expose()
  createdDate: Date;
}
export class ProfileSearchKeywordDto {
  @ApiProperty({ example: 1, description: '프로젝트 ID' })
  @Expose()
  projectId: number;

  @ApiProperty({
    description: '프로필 검색 키워드',
    type: SearchKeywordDto,
  })
  @Expose()
  @IsArray()
  keywords: SearchKeywordDto[];
}


export class ProfileSearchKeywordResponseDto extends ResponseDto {
  @ApiProperty({
    type: ProfileSearchKeywordDto,
    description: '응답 데이터',
  })
  data: ProfileSearchKeywordDto[];
}
