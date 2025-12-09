// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum Imports
import Portfolio from '../../../../../../apps/core-server/src/modules/portfolio/domain/portfolio.entity';
import PortfolioUrl from '../../../../../../apps/core-server/src/modules/portfolio/domain/portfolio-url.entity';

// ** Pipe Imports
import { IsString } from 'class-validator';

export class RequestPortfolioUrlSaveDto {
  @ApiProperty({
    example: 'url 명',
    description: 'url 명',
  })
  @IsString()
  urlName: string;

  @ApiProperty({
    example: 'www.github.com',
    description: 'url 주소',
  })
  @IsString()
  urlPath: string;
}
