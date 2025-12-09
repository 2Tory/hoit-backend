// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

// ** Pipe Imports

export class InterestedResponseDto {
  @Expose()
  @ApiProperty({ example: 1, description: '관심 분야 ID' })
  interestedId: number;
  @Expose()  
  @ApiProperty({
    example: '관심분야',
    description: '관심분야',
  })
  field: string;
}