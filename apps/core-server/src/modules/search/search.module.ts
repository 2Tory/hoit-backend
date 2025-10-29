// ** Nest Imports
import { Module } from '@nestjs/common';
import { ElasticsearchModule } from '@nestjs/elasticsearch';

// ** Typeorm Imports
import SearchService from './service/search.service';

// ** Custom Module Imports


@Module({
  imports: [
    ElasticsearchModule.register({
      node: 'http://125.188.5.149:19200',
    }),
  ],
  exports: [SearchService],
  providers: [SearchService],
})
export default class SearchModule {}
