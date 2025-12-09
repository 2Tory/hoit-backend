// ** Dto, Enum, Entity Imports
import {
  PortfolioPositionResponseDto,
  PortfolioImageResponseDto,
  PortfolioStackResponseDto,
  PortfolioUrlResponseDto,
  PortfolioDto,
  PortfolioListDto,
  PortfolioSimpleDto,
} from 'common-nestjs';
import Portfolio from '../domain/portfolio.entity';
import PortfolioUrl from '../domain/portfolio-url.entity';
import PortfolioImage from '../domain/portfolio-image.entity';
import PortfolioPosition from '../domain/portfolio-position.entity';
import PortfolioStack from '../domain/portfolio-stack.entity';
import { plainToInstance } from 'class-transformer';
import User from '../../user/domain/user.entity';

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
    dto.positions = plainToInstance(PortfolioPositionResponseDto, entity.portfolioPositions ?? [], { excludeExtraneousValues: true });
    dto.stacks = plainToInstance(PortfolioStackResponseDto,entity.portfolioStacks?.map((ps) => ({
        portfolioStackId: ps.portfolioStackId,stackId: ps.stack?.stackId,stack: ps.stack?.stack,
      })) ?? [],
      { excludeExtraneousValues: true }
    );
    dto.portfolioImages =
      entity.portfolioImages?.map((img) => ({
        portfolioImageId: img.portfolioImageId,
        imageFileName: img.imageFileName,
        imageFilePath: img.imageFilePath,
      })) ?? [];

    dto.urls = plainToInstance(PortfolioUrlResponseDto, entity.portfolioUrls ?? [], { excludeExtraneousValues: true });
    return dto
  }

  public toPortfolioSimpleDto(entity: Portfolio): PortfolioSimpleDto {
    const mainImage = entity.portfolioImages?.reduce((prev, curr) => {
      return prev.portfolioImageId < curr.portfolioImageId ? prev : curr;
    }, entity.portfolioImages[0]);
    

    const entityData = {
      ...entity,
      portfolioImage: mainImage?.imageFilePath ?? null,
    };

    return plainToInstance(PortfolioSimpleDto, entityData, {
      excludeExtraneousValues: true,
    });
  }

  public toPortfolioListDto(userEntity: User, portfolioEntities: Portfolio[]): PortfolioListDto {
    const dto = plainToInstance(PortfolioListDto, userEntity, {excludeExtraneousValues: true})
    dto.portfolios = portfolioEntities.map((p) => this.toPortfolioSimpleDto(p)) ?? [];
    return dto
  }

}
