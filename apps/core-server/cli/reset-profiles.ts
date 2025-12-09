import path from 'path';
import * as dotenv from 'dotenv';
import { existsSync } from 'fs';
import { Logger } from '@nestjs/common';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import SearchService from '../src/modules/search/service/search.service';

// ---------------------------------------------------------------------
// NODE_ENV
// ---------------------------------------------------------------------
const nodeEnv = process.env.NODE_ENV || 'development';
const envFilePath = path.resolve(process.cwd(), `.env.${nodeEnv}`);

console.log(`🔍 Loading environment file: ${envFilePath}`);
if (!existsSync(envFilePath)) {
  console.warn(`⚠️ ENV 파일 없음: ${envFilePath}`);
}

dotenv.config({ path: envFilePath });

// ---------------------------------------------------------------------

const logger = new Logger('CLI:ResetIndex');

async function resetIndex() {
  logger.log('profiles 인덱스 초기화 시작...');

  const esNode = process.env.ELASTICSEARCH_NODE;
  if (!esNode) {
    console.error('❌ ELASTICSEARCH_NODE 환경 변수가 설정되지 않았습니다.');
    process.exit(1);
  }

  console.log(`📌 ES NODE = ${esNode}`);

  const esService = new ElasticsearchService({
    node: esNode,
    requestTimeout: 60000,
  });

  const searchService = new SearchService(esService);

  await searchService.resetProfilesIndex();

  logger.log('인덱스 초기화 완료');
}

resetIndex().catch((error) => {
  logger.error('오류 발생:', error);
  process.exit(1);
});
