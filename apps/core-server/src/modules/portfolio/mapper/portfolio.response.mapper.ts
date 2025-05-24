// ** Dto, Enum, Entity Imports
import {
  PortfolioPositionResponseDto,
  PortfolioImageResponseDto,
  PortfolioStackResponseDto,
  PortfolioUrlResponseDto,
  PortfolioDto,
} from 'common-nestjs';
import Portfolio from '../domain/portfolio.entity';
import PortfolioUrl from '../domain/portfolio-url.entity';
import PortfolioImage from '../domain/portfolio-image.entity';
import PortfolioPosition from '../domain/portfolio-position.entity';
import PortfolioStack from '../domain/portfolio-stack.entity';
import { plainToInstance } from 'class-transformer';

export default class PortfolioResponseMapper {
  public toPortfolioPositionResponseDto(entity: PortfolioPosition): PortfolioPositionResponseDto {
    return plainToInstance(PortfolioPositionResponseDto, entity, {
      excludeExtraneousValues: true
    })
  }

  public toPortfolioStackResponseDto(entity: PortfolioStack): PortfolioStackResponseDto {
    return plainToInstance(PortfolioStackResponseDto, entity, {
      excludeExtraneousValues: true,
    });
  }
  
    public toPortfolioImageResponseDto(entity: PortfolioImage): PortfolioImageResponseDto {
      return plainToInstance(PortfolioImageResponseDto, entity, {
        excludeExtraneousValues: true,
      });
    }

  public toPortfolioUrlResponseDto(entity: PortfolioUrl): PortfolioUrlResponseDto {
    return plainToInstance(PortfolioUrlResponseDto, entity, {
      excludeExtraneousValues: true,
    });
  }

  public toPortfolioDto(entity: Portfolio): PortfolioDto {
    const entityData = { ...entity, ...entity.userId };

    const dto = plainToInstance(PortfolioDto, entityData, { excludeExtraneousValues: true })

    dto.positions = entity.portfolioPositions?.map((p) => this.toPortfolioPositionResponseDto(p)) ?? [];
    dto.stacks = entity.portfolioStacks?.map((s) => this.toPortfolioStackResponseDto(s)) ?? [];
    dto.portfolioImages = entity.portfolioImages?.map((i) => this.toPortfolioImageResponseDto(i)) ?? [];
    dto.urls = entity.portfolioUrls?.map((u) => this.toPortfolioUrlResponseDto(u)) ?? [];

    return dto
  }

}
