// ** Nest Imports
import { Module } from '@nestjs/common';
import { ElasticsearchModule } from '@nestjs/elasticsearch';

// ** Typeorm Imports
import SearchService from './service/search.service';

// ** Custom Module Imports
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    ElasticsearchModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        node: config.get('ELASTICSEARCH_NODE'),
      }),
    }),
  ],
  exports: [SearchService],
  providers: [SearchService],
})
export default class SearchModule {}
