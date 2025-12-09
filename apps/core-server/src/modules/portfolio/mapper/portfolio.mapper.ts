// ** Dto, Enum, Entity Imports
import {
  PortfolioDisplayOrderDto,
  RequestPortfolioImageSaveDto,
  RequestPortfolioImageUpdateDto,
  RequestPortfolioPositionUpdateDto,
  RequestPortfolioStackUpdateDto,
  RequestPortfolioSaveDto,
  RequestPortfolioUpdateDto,
  RequestPortfolioUrlSaveDto,
  RequestPortfolioUrlUpdateDto,
} from 'common-nestjs';
import Portfolio from '../domain/portfolio.entity';
import PortfolioUrl from '../domain/portfolio-url.entity';
import User from '../../user/domain/user.entity';
import PortfolioImage from '../domain/portfolio-image.entity';
import PortfolioPosition from '../domain/portfolio-position.entity';
import PortfolioStack from '../domain/portfolio-stack.entity';
import Stack from '../../stack/domain/stack.entity';

export default class PortfolioMapper {
  public toEntityFromSavePortfolio(
    dto: RequestPortfolioSaveDto,
    user: User,
    displayOrder?: number,
  ): Portfolio {
    return new Portfolio({
      portfolioTitle: dto.portfolioTitle,
      personnal: dto.personnal,
      startPeriod: dto.startPeriod,
      endPeriod: dto.endPeriod,
      description: dto.description,
      deployment: dto.deployment,
      performance: dto.performance,
      displayOrder: displayOrder,
      userId: user,
    });
  }

  public toEntityFromUpdatePortfolio(
    dto: RequestPortfolioUpdateDto,
    user: User,
  ): Portfolio {
    return new Portfolio({
      portfolioId: dto.portfolioId,
      portfolioTitle: dto.portfolioTitle,
      personnal: dto.personnal,
      startPeriod: dto.startPeriod,
      endPeriod: dto.endPeriod,
      description: dto.description,
      deployment: dto.deployment,
      performance: dto.performance,
      userId: user,
    });
  }

  public toEntityFromSavePortfolioStack(portfolio: Portfolio, stack: Stack,
  ): PortfolioStack {
    return new PortfolioStack({
      portfolioId: portfolio,
      stack: stack,
    });
  }

  public toEntityFromUpdatePortfolioStack(portfolio: Portfolio,stack: Stack, dto: RequestPortfolioStackUpdateDto,
  ): PortfolioStack {
    return new PortfolioStack({
      portfolioId: portfolio,
      stack: stack,
      isDeleted: dto.isDeleted ?? false,
    });
  }

  public toEntityFromSavePortfolioPosition(
    portfolio: Portfolio,
    position: string,
  ): PortfolioPosition {
    return new PortfolioPosition({
      portfolioId: portfolio,
      position: position,
    });
  }

  public toEntityFromUpdatePortfolioPosition(
    portfolio: Portfolio,
    dto: RequestPortfolioPositionUpdateDto,
  ): PortfolioPosition {
    return new PortfolioPosition({
      portfolioId: portfolio,
      portfolioPositionId: dto.portfolioPositionId,
      position: dto.position,
      isDeleted: dto.isDeleted,
    });
  }

  public toEntityFromSavePortfolioImage(
    portfolio: Portfolio,
    dto: RequestPortfolioImageSaveDto,
  ): PortfolioImage {
    return new PortfolioImage({
      portfolioId: portfolio,
      imageFileName: dto.imageFileName,
      imageFilePath: dto.imageFilePath,
    });
  }

  public toEntityFromUpdatePortfolioImage(
    portfolio: Portfolio,
    dto: RequestPortfolioImageUpdateDto,
  ): PortfolioImage {
    return new PortfolioImage({
      portfolioId: portfolio,
      portfolioImageId: dto.portfolioImageId,
      imageFileName: dto.imageFileName,
      imageFilePath: dto.imageFilePath,
      isDeleted: dto.isDeleted,
    });
  }

  public toEntityFromUpdatePortfolioUrl(
    portfolio: Portfolio,
    dto: RequestPortfolioUrlUpdateDto,
  ): PortfolioUrl {
    return new PortfolioUrl({
      portfolioId: portfolio,
      portfolioUrlId: dto.portfolioUrlId,
      urlName: dto.urlName,
      urlPath: dto.urlPath,
      isDeleted: dto.isDeleted ?? false,
    });
  }

  public toEntityFromSavePortfolioUrl(
    portfolio: Portfolio,
    dto: RequestPortfolioUrlSaveDto,
  ): PortfolioUrl {
    return new PortfolioUrl({
      portfolioId: portfolio,
      urlName: dto.urlName,
      urlPath: dto.urlPath,
    });
  }
}
