// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import DelayHeatmap from '../domain/delayheatmap.entity';

@CustomRepository(DelayHeatmap)
export default class DelayHeatmapRepository extends Repository<DelayHeatmap> {}
