import { ElasticsearchService } from "@nestjs/elasticsearch";
import SearchService from "../src/modules/search/service/search.service";
import { Logger } from "@nestjs/common";

const logger = new Logger('CLI:IndexProfiles');

async function resetIndex() {
  
  logger.log('profiles 인덱스 초기화 시작...');

  const esService = new ElasticsearchService({
    node: 'http://125.188.5.149:19200',
    requestTimeout: 60000,
  });

  const searchService = new SearchService(esService);
  await searchService.resetProfilesIndex();

  logger.log('인덱스 초기화 완료');
}

resetIndex().catch((error) => {
  logger.log('오류 발생:', error);
  process.exit(1);
});
