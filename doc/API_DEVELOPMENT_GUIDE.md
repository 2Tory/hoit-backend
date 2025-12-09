# API 개발 가이드 및 마이크로서비스 이벤트 플로우

## 📐 시스템 아키텍처 개요

### 마이크로서비스 구성
```
Client Request
      ↓
Gateway Server (Port 8000)
      ↓ TCP/MessagePattern
Core Server (Port 8180)
      ↓ Event/Queue
Other Microservices (8280-8680)
```

### 서비스 간 통신 포트
- **Gateway Server**: 8000 (HTTP API Gateway)
- **Core Server**: 8180 (User Service)
- **Task Server**: 8280
- **Log Server**: 8380
- **Push Server**: 8480
- **Chat Server**: 8580
- **(Reserved)**: 8680

## 🔄 이벤트 플로우 상세

### 1. HTTP 요청 처리 흐름

```
[Client] 
    ↓ HTTP Request
[Gateway Server - Controller]
    ↓ ClientProxy.send()
[Core Server - Controller] 
    ↓ MessagePattern Handler
[Core Server - Service]
    ↓ Business Logic
[Core Server - Repository]
    ↓ Database Query
[Response back through chain]
```

### 2. Gateway → Microservice 통신 패턴

#### Gateway Controller (요청 발신)
```typescript
// apps/gateway-server/src/modules/user/controller/user.controller.ts
@Controller({ path: '/user', version: '1' })
export default class UserController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @Get('/')
  public async findOne(@GetUser() user: User): Promise<any> {
    // TCP 통신으로 Core Server에 이벤트 전송
    const data = await this.userServiceClient
      .send('user.find.one', user)  // 이벤트 패턴과 데이터
      .toPromise();
    
    return CommonResponse.createResponse({
      data,
      message: '조회 성공',
      statusCode: 200,
    });
  }
}
```

#### Core Server Controller (요청 수신)
```typescript
// apps/core-server/src/modules/user/controller/user.controller.ts
@Controller({ path: '/user', version: '1' })
export default class UserController {
  constructor(private readonly userService: UserService) {}

  @MessagePattern('user.find.one')  // Gateway에서 보낸 이벤트 패턴
  public async findOne(user: User): Promise<UserInfoDto> {
    return await this.userService.findOne(user);
  }
}
```

### 3. 서비스 프록시 설정

```typescript
// apps/gateway-server/src/modules/proxy/proxy.module.ts
@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'USER_SERVICE',  // DI 토큰
        transport: Transport.TCP,
        options: { host: 'localhost', port: 8180 }
      },
      // ... 다른 서비스들
    ]),
  ],
  exports: [ClientsModule],
})
export class ClientProxyModule {}
```

## 🛠 신규 API 개발 단계별 가이드

### Step 1: DTO 정의 (공통 패키지)

#### 1-1. Request DTO 생성
```typescript
// packages/common-nestjs/libs/dto/core/[module]/[feature].dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsString, IsEmail, IsEnum, IsOptional, IsDateString } from 'class-validator';

export class RequestCreatePostDto {
  @Expose()
  @ApiProperty({
    example: '게시글 제목',
    description: '게시글 제목',
    required: true,
  })
  @IsString({ message: '제목은 문자열이어야 합니다.' })
  title: string;

  @Expose()
  @ApiProperty({
    example: '게시글 내용입니다.',
    description: '게시글 내용',
    required: true,
  })
  @IsString()
  content: string;

  @Expose()
  @ApiProperty({
    example: 'DRAFT',
    description: '게시글 상태',
    enum: PostStatus,
    required: false,
  })
  @IsEnum(PostStatus)
  @IsOptional()
  status?: PostStatus;

  @Expose()
  @ApiProperty({
    example: '2024-01-01',
    description: '발행일',
    required: false,
  })
  @IsDateString({}, { message: '날짜 형식(YYYY-MM-DD)이어야 합니다.' })
  @IsOptional()
  publishDate?: Date;
}
```

#### 1-2. Response DTO 생성
```typescript
// packages/common-nestjs/libs/dto/core/[module]/[feature].response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class PostResponseDto {
  @Expose()
  @ApiProperty({ example: 1, description: '게시글 ID' })
  id: number;

  @Expose()
  @ApiProperty({ example: '게시글 제목', description: '제목' })
  title: string;

  @Expose()
  @ApiProperty({ example: '게시글 내용', description: '내용' })
  content: string;

  @Expose()
  @ApiProperty({ example: 'PUBLISHED', description: '상태' })
  status: string;

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00Z', description: '생성일' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00Z', description: '수정일' })
  updatedAt: Date;
}
```

#### 1-3. Swagger Response 정의
```typescript
// packages/common-nestjs/libs/response/[module].response.ts
import { ApiResponseOptions } from '@nestjs/swagger';

export class PostResponse {
  static readonly createPost: Record<number, ApiResponseOptions> = {
    200: {
      description: '게시글 생성 성공',
      content: {
        'application/json': {
          example: {
            statusCode: 200,
            message: '게시글이 성공적으로 생성되었습니다.',
            data: {
              id: 1,
              title: '게시글 제목',
              content: '게시글 내용',
              status: 'DRAFT',
              createdAt: '2024-01-01T00:00:00Z',
            },
          },
        },
      },
    },
    400: {
      description: '잘못된 요청',
      content: {
        'application/json': {
          example: {
            statusCode: 400,
            message: '필수 필드가 누락되었습니다.',
            error: 'Bad Request',
          },
        },
      },
    },
  };
}
```

### Step 2: Entity 정의 (Core Server)

```typescript
// apps/core-server/src/modules/post/domain/post.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import User from '../../user/domain/user.entity';

@Entity('posts')
export default class Post {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ 
    type: 'enum', 
    enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'],
    default: 'DRAFT'
  })
  status: string;

  @ManyToOne(() => User, (user) => user.posts)
  author: User;

  @Column({ type: 'datetime', nullable: true })
  publishDate: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'datetime', nullable: true })
  deletedAt: Date;
}
```

### Step 3: Repository 구현 (Core Server)

```typescript
// apps/core-server/src/modules/post/repository/post.repository.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Post from '../domain/post.entity';
import { Transactional } from 'typeorm-transactional';

@Injectable()
export default class PostRepository {
  constructor(
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
  ) {}

  @Transactional()
  async create(data: Partial<Post>): Promise<Post> {
    const post = this.postRepository.create(data);
    return await this.postRepository.save(post);
  }

  async findById(id: number): Promise<Post | null> {
    return await this.postRepository.findOne({
      where: { id },
      relations: ['author'],
    });
  }

  async findAll(userId: number): Promise<Post[]> {
    return await this.postRepository.find({
      where: { 
        author: { id: userId },
        deletedAt: null,
      },
      order: { createdAt: 'DESC' },
    });
  }

  @Transactional()
  async update(id: number, data: Partial<Post>): Promise<Post> {
    await this.postRepository.update(id, data);
    return await this.findById(id);
  }

  @Transactional()
  async softDelete(id: number): Promise<void> {
    await this.postRepository.update(id, { 
      deletedAt: new Date() 
    });
  }
}
```

### Step 4: Service 구현 (Core Server)

```typescript
// apps/core-server/src/modules/post/service/post.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import PostRepository from '../repository/post.repository';
import { RequestCreatePostDto, PostResponseDto } from 'common-nestjs';
import User from '../../user/domain/user.entity';

@Injectable()
export default class PostService {
  constructor(
    private readonly postRepository: PostRepository,
  ) {}

  async create(user: User, dto: RequestCreatePostDto): Promise<PostResponseDto> {
    // 비즈니스 로직 검증
    if (!dto.title || !dto.content) {
      throw new BadRequestException('제목과 내용은 필수입니다.');
    }

    const post = await this.postRepository.create({
      ...dto,
      author: user,
    });

    return this.toResponseDto(post);
  }

  async findAll(user: User): Promise<PostResponseDto[]> {
    const posts = await this.postRepository.findAll(user.id);
    return posts.map(post => this.toResponseDto(post));
  }

  async findOne(id: number, user: User): Promise<PostResponseDto> {
    const post = await this.postRepository.findById(id);
    
    if (!post) {
      throw new NotFoundException('게시글을 찾을 수 없습니다.');
    }

    if (post.author.id !== user.id) {
      throw new BadRequestException('접근 권한이 없습니다.');
    }

    return this.toResponseDto(post);
  }

  async update(id: number, user: User, dto: Partial<RequestCreatePostDto>): Promise<PostResponseDto> {
    const post = await this.findOne(id, user);
    
    const updated = await this.postRepository.update(id, dto);
    return this.toResponseDto(updated);
  }

  async delete(id: number, user: User): Promise<void> {
    await this.findOne(id, user);
    await this.postRepository.softDelete(id);
  }

  private toResponseDto(post: any): PostResponseDto {
    return {
      id: post.id,
      title: post.title,
      content: post.content,
      status: post.status,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };
  }
}
```

### Step 5: Controller 구현 (Core Server)

```typescript
// apps/core-server/src/modules/post/controller/post.controller.ts
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import PostService from '../service/post.service';
import { RequestCreatePostDto, PostResponseDto, User } from 'common-nestjs';

@Controller()
export default class PostController {
  constructor(private readonly postService: PostService) {}

  @MessagePattern('post.create')
  async create(
    @Payload() data: { user: User; dto: RequestCreatePostDto }
  ): Promise<PostResponseDto> {
    return await this.postService.create(data.user, data.dto);
  }

  @MessagePattern('post.find.all')
  async findAll(@Payload() user: User): Promise<PostResponseDto[]> {
    return await this.postService.findAll(user);
  }

  @MessagePattern('post.find.one')
  async findOne(
    @Payload() data: { id: number; user: User }
  ): Promise<PostResponseDto> {
    return await this.postService.findOne(data.id, data.user);
  }

  @MessagePattern('post.update')
  async update(
    @Payload() data: { id: number; user: User; dto: Partial<RequestCreatePostDto> }
  ): Promise<PostResponseDto> {
    return await this.postService.update(data.id, data.user, data.dto);
  }

  @MessagePattern('post.delete')
  async delete(
    @Payload() data: { id: number; user: User }
  ): Promise<void> {
    return await this.postService.delete(data.id, data.user);
  }
}
```

### Step 6: Module 구성 (Core Server)

```typescript
// apps/core-server/src/modules/post/post.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import Post from './domain/post.entity';
import PostController from './controller/post.controller';
import PostService from './service/post.service';
import PostRepository from './repository/post.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Post])],
  controllers: [PostController],
  providers: [PostService, PostRepository],
  exports: [PostService],
})
export default class PostModule {}
```

### Step 7: Gateway Controller 구현

```typescript
// apps/gateway-server/src/modules/post/controller/post.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  CommonResponse,
  GetUser,
  User,
  RequestCreatePostDto,
  PostResponse,
} from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

@ApiTags('Post')
@ApiBearerAuth('access-token')
@UseGuards(JwtAccessGuard)
@Controller({ path: '/post', version: '1' })
export default class PostController {
  constructor(
    @Inject('USER_SERVICE') private readonly coreServiceClient: ClientProxy,
  ) {}

  @Post('/')
  @ApiOperation({ summary: '게시글 생성' })
  @ApiBody({ type: RequestCreatePostDto })
  @ApiResponse(PostResponse.createPost[200])
  @ApiResponse(PostResponse.createPost[400])
  async create(
    @GetUser() user: User,
    @Body() dto: RequestCreatePostDto,
  ): Promise<any> {
    const data = await this.coreServiceClient
      .send('post.create', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '게시글이 성공적으로 생성되었습니다.',
      statusCode: 200,
    });
  }

  @Get('/')
  @ApiOperation({ summary: '게시글 목록 조회' })
  @ApiResponse(PostResponse.findAllPosts[200])
  async findAll(@GetUser() user: User): Promise<any> {
    const data = await this.coreServiceClient
      .send('post.find.all', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '게시글 목록을 성공적으로 조회했습니다.',
      statusCode: 200,
    });
  }

  @Get('/:id')
  @ApiOperation({ summary: '게시글 상세 조회' })
  @ApiParam({ name: 'id', type: 'number', description: '게시글 ID' })
  @ApiResponse(PostResponse.findOnePost[200])
  @ApiResponse(PostResponse.findOnePost[404])
  async findOne(
    @GetUser() user: User,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<any> {
    const data = await this.coreServiceClient
      .send('post.find.one', { id, user })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '게시글을 성공적으로 조회했습니다.',
      statusCode: 200,
    });
  }

  @Patch('/:id')
  @ApiOperation({ summary: '게시글 수정' })
  @ApiParam({ name: 'id', type: 'number', description: '게시글 ID' })
  @ApiBody({ type: RequestCreatePostDto })
  @ApiResponse(PostResponse.updatePost[200])
  @ApiResponse(PostResponse.updatePost[404])
  async update(
    @GetUser() user: User,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: Partial<RequestCreatePostDto>,
  ): Promise<any> {
    const data = await this.coreServiceClient
      .send('post.update', { id, user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '게시글이 성공적으로 수정되었습니다.',
      statusCode: 200,
    });
  }

  @Delete('/:id')
  @ApiOperation({ summary: '게시글 삭제' })
  @ApiParam({ name: 'id', type: 'number', description: '게시글 ID' })
  @ApiResponse(PostResponse.deletePost[200])
  @ApiResponse(PostResponse.deletePost[404])
  async delete(
    @GetUser() user: User,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<any> {
    await this.coreServiceClient
      .send('post.delete', { id, user })
      .toPromise();

    return CommonResponse.createResponse({
      data: null,
      message: '게시글이 성공적으로 삭제되었습니다.',
      statusCode: 200,
    });
  }
}
```

### Step 8: Gateway Module 구성

```typescript
// apps/gateway-server/src/modules/post/post.module.ts
import { Module, forwardRef } from '@nestjs/common';
import PostController from './controller/post.controller';
import PostService from './service/post.service';
import { ClientProxyModule } from '../proxy/proxy.module';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  controllers: [PostController],
  providers: [PostService],
  exports: [PostService],
})
export default class PostModule {}
```

### Step 9: Module 등록

#### Core Server에 모듈 추가
```typescript
// apps/core-server/src/modules/core.module.ts
import PostModule from './post/post.module';

@Module({
  imports: [
    // ... 기존 모듈들
    PostModule,  // 새로운 모듈 추가
  ],
})
export default class CoreModule {}
```

#### Gateway Server에 모듈 추가
```typescript
// apps/gateway-server/src/modules/core.module.ts
import PostModule from './post/post.module';

@Module({
  imports: [
    // ... 기존 모듈들
    PostModule,  // 새로운 모듈 추가
  ],
})
export default class CoreModule {}
```

## 🔍 디버깅 및 테스트

### 1. 이벤트 패턴 확인
```bash
# Gateway에서 send()로 보내는 패턴과
# Core에서 @MessagePattern()으로 받는 패턴이 일치하는지 확인
'post.create' === 'post.create' ✓
```

### 2. 서비스 프록시 연결 확인
```bash
# Gateway의 ClientProxy 포트와 
# Core Server의 실제 포트가 일치하는지 확인
USER_SERVICE: port 8180 === Core Server: port 8180 ✓
```

### 3. DTO 임포트 경로 확인
```typescript
// 공통 패키지에서 임포트
import { RequestCreatePostDto } from 'common-nestjs';
// NOT: import { RequestCreatePostDto } from '../dto/...';
```

### 4. Swagger 문서 확인
```bash
# 개발 환경에서 Swagger UI 접속
http://localhost:8000/swagger
```

## 📋 체크리스트

### API 개발 시 필수 확인 사항

- [ ] **DTO 생성** (packages/common-nestjs)
  - [ ] Request DTO with validation
  - [ ] Response DTO
  - [ ] Swagger response definitions

- [ ] **Core Server 구현**
  - [ ] Entity 정의
  - [ ] Repository 구현
  - [ ] Service 비즈니스 로직
  - [ ] Controller with MessagePattern
  - [ ] Module 구성 및 등록

- [ ] **Gateway Server 구현**
  - [ ] Controller with HTTP endpoints
  - [ ] ClientProxy 이벤트 발송
  - [ ] Guard 적용 (인증 필요 시)
  - [ ] Module 구성 및 등록

- [ ] **테스트**
  - [ ] Unit tests for Service
  - [ ] E2E tests for Controller
  - [ ] Swagger documentation check

## 🚨 주의사항

1. **트랜잭션 처리**: Repository 메서드에 `@Transactional()` 데코레이터 사용
2. **에러 처리**: 적절한 HTTP 예외 throw (NotFoundException, BadRequestException 등)
3. **인증/인가**: JwtAccessGuard 사용 및 user 정보 검증
4. **Soft Delete**: 실제 삭제 대신 deletedAt 필드 업데이트
5. **이벤트 패턴 네이밍**: `[모듈].[동작].[세부]` 형식 준수 (예: user.find.one)
6. **응답 표준화**: CommonResponse.createResponse() 사용
7. **환경 변수**: 포트 및 설정은 .env 파일에서 관리

## 🔧 트러블슈팅

### 자주 발생하는 문제들

#### 1. "Cannot read properties of undefined" 에러
- ClientProxy 주입 확인
- Module에서 ClientProxyModule import 확인

#### 2. "No matching message handler" 에러
- MessagePattern 문자열 일치 확인
- Core Server 모듈이 제대로 등록되었는지 확인

#### 3. "Connection refused" 에러
- 각 서비스가 올바른 포트에서 실행 중인지 확인
- Docker 컨테이너 실행 상태 확인

#### 4. DTO validation 실패
- class-transformer의 @Expose() 데코레이터 확인
- ValidationPipe 설정 확인