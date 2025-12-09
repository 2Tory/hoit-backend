import path from 'path';
import * as dotenv from 'dotenv';
import { existsSync } from 'fs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

const nodeEnv = process.env.NODE_ENV || 'staging';
const envPath = path.resolve(process.cwd(), `.env.${nodeEnv}`);

console.log(`🔍 CLI ENV 파일 로딩 시도: ${envPath}`);
if (!existsSync(envPath)) {
  console.warn(`⚠️  ENV 파일 없음: ${envPath}`);
}

dotenv.config({ path: envPath });

import { AppDataSource } from '../src/database/data-source';
import Profile from '../src/modules/profile/domain/profile.entity';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import SearchService from '../src/modules/search/service/search.service';

if (typeof (globalThis as any).File === 'undefined') {
  class PolyfillFile {
    name: string;
    lastModified: number;
    size: number;
    type: string;
    constructor(parts: any[], filename: string, options: any = {}) {
      this.name = filename;
      this.lastModified = options.lastModified || Date.now();
      this.size = Array.isArray(parts)
        ? parts.reduce((acc, part) => acc + (part?.length || 0), 0)
        : 0;
      this.type = options.type || '';
    }
  }
  (globalThis as any).File = PolyfillFile;
}

const logger = new Logger('CLI:IndexProfiles');

async function runIndexing() {
  logger.log('Profile 인덱싱 시작...');

  // DB 연결 생성
  const CliDataSource = new DataSource({
    ...AppDataSource.options,
    entities: [path.resolve(__dirname, '../src/modules/**/*.entity.{js,ts}')],
  });

  await CliDataSource.initialize();

  const profileRepository = CliDataSource.getRepository(Profile);

  const esNode = process.env.ELASTICSEARCH_NODE;
  console.log(`📌 CLI Elasticsearch node = ${esNode}`);

  const esService = new ElasticsearchService({
    node: esNode,
    requestTimeout: 120000,
  });

  const searchService = new SearchService(esService);

  // DB에서 프로필 전체 조회
  const profiles = await profileRepository.find({
    withDeleted: true,
    relations: [
      'userId',
      'profileStacks.stack',
      'awards',
      'certificates',
      'profileUrls',
      'profilePositions',
      'careers',
      'activityHistories',
      'interested',
    ],
  });

  logger.log(`총 ${profiles.length}개 프로필 로딩됨`);

  // Elasticsearch 배치 인덱싱
  const BATCH_SIZE = 10;
  for (let i = 0; i < profiles.length; i += BATCH_SIZE) {
    const batch = profiles.slice(i, i + BATCH_SIZE);

    await Promise.all(
      batch.map((profile) => searchService.indexProfile(profile)),
    );

    logger.log(`✅ ${i + batch.length}/${profiles.length} 인덱싱 완료`);
  }

  logger.log('모든 프로필 인덱싱 완료');
  await CliDataSource.destroy();
}

runIndexing().catch((error) => {
  logger.error('인덱싱 중 오류 발생: ', error);
  process.exit(1);
});
