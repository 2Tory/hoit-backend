// ** Nest Imports
import { forwardRef, Module } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import PortfolioController from './controller/portfolio.controller';
import PortfolioService from './service/portfolio.service';
import Portfolio from './domain/portfolio.entity';
import PortfolioImage from './domain/portfolio-image.entity';
import PortfolioStack from './domain/portfolio-stack.entity';
import PortfolioUrl from './domain/portfolio-url.entity';
import PortfolioPosition from './domain/portfolio-position.entity';
import PortfolioRepository from './repository/portfolio.repository';
import PortfolioImageRepository from './repository/portfolio-image.repository';
import PortfolioPositionRepository from './repository/portfolio-position.repository';
import PortfolioStackRepository from './repository/portfolio-stack.repository';
import PortfolioUrlRepository from './repository/portfolio-url.repository';
import UserModule from '../user/user.module';
import StackModule from '../stack/stack.module';
import PortfolioCommandService from './service/portfolio.helper.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Portfolio,
      PortfolioImage,
      PortfolioPosition,
      PortfolioStack,
      PortfolioUrl,
    ]),
    TypeOrmExModule.forCustomRepository([
      PortfolioRepository,
      PortfolioImageRepository,
      PortfolioPositionRepository,
      PortfolioStackRepository,
      PortfolioUrlRepository,
    ]),
    forwardRef(() => UserModule),
    StackModule,
  ],
  exports: [PortfolioService, PortfolioCommandService],
  controllers: [PortfolioController],
  providers: [PortfolioService, PortfolioCommandService],
})
export default class PortfolioModule {}
