import path from 'path';
import * as dotenv from 'dotenv';
import { existsSync } from 'fs';

// NODE_ENV에 따라 자동으로 env 파일 선택
const nodeEnv = process.env.NODE_ENV || 'development';
const envFilePath = path.resolve(
  process.cwd(),
  `.env.${nodeEnv}`,
);

// 파일 존재 여부 로그 찍기 (디버깅용)
console.log(`🔍 Loading environment file: ${envFilePath}`);
if (!existsSync(envFilePath)) {
  console.warn(`⚠️  .env file not found at ${envFilePath}`);
}

dotenv.config({ path: envFilePath });

// ---- Node 18용 File 폴리필 ----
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
// ---- End Polyfill ----

import { AppDataSource } from '../src/database/data-source';
import Profile from '../src/modules/profile/domain/profile.entity';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import SearchService from '../src/modules/search/service/search.service';
import { DataSource } from 'typeorm';
import { Logger } from '@nestjs/common';

const logger = new Logger('CLI:IndexProfiles');

async function runIndexing() {
  logger.log('Profile 인덱싱 시작...');

  // 데이터베이스 연결
  // AppDataSource를 복제하고 entity 경로만 수정
  const CliDataSource = new DataSource({
    ...AppDataSource.options,
    entities: [path.resolve(__dirname, '../src/modules/**/*.entity.{js,ts}')],
  });
  await CliDataSource.initialize();

  const profileRepository = CliDataSource.getRepository(Profile);

  // ElasticsearchService 인스턴스 수동 생성
  const esService = new ElasticsearchService({
    node: 'http://125.188.5.149:19200',
    requestTimeout: 120000,
  });

  const searchService = new SearchService(esService);

  // 모든 프로필 + 관계 테이블 데이터 로드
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

  logger.log(`총 ${profiles.length}개 프로필 불러옴`);

  // Elasticsearch에 인덱싱
  // 병렬 인덱싱 (10개씩 처리)
  const BATCH_SIZE = 10;

  for (let i = 0; i < profiles.length; i += BATCH_SIZE) {
    const batch = profiles.slice(i, i + BATCH_SIZE);

    await Promise.all(
      batch.map((profile) => searchService.indexProfile(profile)),
    );

    logger.log(`✅ ${i + batch.length}/${profiles.length} 인덱싱 완료`);
  }

  // 종료
  logger.log('모든 프로필 인덱싱 완료');
  await CliDataSource.destroy();
}

runIndexing().catch((error) => {
  logger.error('인덱싱 중 오류 발생: ', error);
  process.exit(1);
});
