// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import { RequestPagingDto } from 'common-nestjs';

// ** Custom Module Imports

@Injectable()
export default class SearchService {
  constructor(
    private readonly elasticSearchService : ElasticsearchService
  ) {}

  private logger = new Logger(SearchService.name);

  async indexProfile(profile: any) {
    await this.elasticSearchService.index({
      index: 'profiles',
      id: profile.profileId.toString(),
      document: profile,
    })
  }

  async updateProfileIsDeleted(profileId: number) {
    await this.elasticSearchService.update({
      index: 'profiles',
      id: profileId.toString(),
      doc: {isDeleted: 1, deletedDate: new Date()}
    })
  }

  async updateProfileIsProfile(profileId: number, isProfile: boolean) {
    await this.elasticSearchService.update({
      index: 'profiles',
      id: profileId.toString(),
      doc: {isProfile: isProfile}
    })
  }

  async resetProfilesIndex() {
    try {
      // 기존 인덱스 삭제
      const exists = await this.elasticSearchService.indices.exists({index: 'profiles'})

      if (exists) {
        this.logger.warn('기존 profiles 인덱스 삭제 중...')
        await this.elasticSearchService.indices.delete({index:'profiles'});
      }
    } catch(error) {
      this.logger.error('인덱스 초기화 실패', error)
      throw error
    }
  }

  async searchProfiles(keyword: string, paging: RequestPagingDto){
    const lowered = keyword.toLowerCase();

    const { hits } = await this.elasticSearchService.search({
      index: 'profiles',
      _source: true, // 모든 필드 반환
      query: {
        bool: {
          must: [
            {
              multi_match: {
                query: lowered,
                fields: [
                  'profilePositions.position^3', // 포지션 가중치 3
                  'profileStacks.stack.stack^3', // 스택 가중치 3
                  'profileTitle^2', // 프로필 제목 가중치 2
                  'detail^2', // 자기소개 가중치 2
                  'userId.name^2', // 사용자 이름 가중치 2
                  'interest^2', // 흥미 가중치 2
                ],
                fuzziness: 'AUTO', // 오타 허용
                type: 'best_fields',
              },
            },
          ],
          should: [
            {
              bool: {
                should: [
                  {
                    bool: {
                      must: [
                        { term: { 'profilePositions.isDeleted': 0 } },
                        {
                          wildcard: {
                            'profilePositions.position.keyword': `*${lowered}*`,
                          },
                        },
                      ],
                    },
                  },
                  {
                    bool: {
                      must: [
                        { term: { 'profileStacks.isDeleted': 0 } },
                        {
                          wildcard: {
                            'profileStacks.stack.stack.keyword': `*${lowered}*`,
                          },
                        },
                      ],
                    },
                  },
                  { wildcard: { 'profileTitle.keyword': `*${lowered}*` } },
                  { wildcard: { 'detail.keyword': `*${lowered}*` } },
                  { wildcard: { 'userId.name.keyword': `*${lowered}*` } },
                  { wildcard: { 'interest.keyword': `*${lowered}*` } },
                ],
              },
            },
          ],
          filter: [{ term: { isDeleted: 0 } }, { term: { isProfile: true } }],
        },
      },
      sort: [
        { _score: { order: 'desc' } }, // 유사도 높은순
      ],
      from: paging?.offset ?? 0,
      size: paging?.pageSize ?? 20,
    });

    return hits.hits.map((hit: any) => ({
      // id: hit._id,
      score: hit._score,
      ...hit._source,
    }))
  }


}
