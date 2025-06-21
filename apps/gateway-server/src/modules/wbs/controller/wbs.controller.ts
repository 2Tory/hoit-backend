// ** Nest Imports
import {
  Controller,
  Get,
  Inject,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Module Imports

// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

// ** Utils Imports

// ** Response Imports
import {
  CommonResponse,
  createServerExceptionResponse,
  createUnauthorizedResponse,
  GetUser,
  RequestWbsUpdateDto,
  User,
  WbsChangeNameDto,
  WbsChangeNameResponseDto,
  WbsCreateDto,
  WbsCreateResponseDto,
  WbsGetRequestDto,
  WbsGetResponseDto,
  WbsResponseDto,
} from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** Dto Imports

@ApiTags('WBS')
@ApiBearerAuth('access-token')
@UseGuards(JwtAccessGuard)
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/wbs', version: '1' })
export default class WbsController {
  constructor(
    @Inject('TASK_SERVICE') private readonly taskServiceClient: ClientProxy,
  ) {}

  /**
   * WBS 전체 리스트 조회
   */
  @ApiOperation({ summary: 'WBS 전체 리스트 조회' })
  @ApiResponse({ type: WbsResponseDto, isArray: true })
  @Get('/')
  public async findAll(@GetUser() user: User): Promise<any> {
    const data = await this.taskServiceClient
      .send('wbs.find.all', user)
      .toPromise();

    return CommonResponse.createResponse<WbsResponseDto>({
      data,
      message: 'WBS 전체 리스트 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * WBS 생성
   */
  @ApiOperation({ summary: 'WBS 생성' })
  @ApiBody({ type: WbsCreateDto })
  @ApiResponse({ type: WbsCreateResponseDto })
  @Post('/')
  public async create(@GetUser() user: User): Promise<any> {
    const data = await this.taskServiceClient
      .send('wbs.create', user)
      .toPromise();

    return CommonResponse.createResponse<WbsCreateResponseDto>({
      data,
      message: 'WBS 생성 성공',
      statusCode: 200,
    });
  }

  /**
   * WBS 이름 수정
   */
  @ApiOperation({ summary: 'WBS 이름 수정' })
  @ApiBody({ type: WbsChangeNameDto })
  @ApiResponse({ type: WbsChangeNameResponseDto })
  @Patch('/:wbsId')
  public async changeName(@GetUser() user: User): Promise<any> {
    const data = await this.taskServiceClient
      .send('wbs.change.name', user)
      .toPromise();

    return CommonResponse.createResponse<WbsChangeNameResponseDto>({
      data,
      message: 'WBS 이름 수정 성공',
      statusCode: 200,
    });
  }

  /**
   * WBS 조회
   */
  @ApiOperation({ summary: 'WBS 조회' })
  @ApiBody({ type: WbsGetRequestDto })
  @ApiResponse({ type: WbsGetResponseDto })
  @Get('/:wbsId')
  public async get(@GetUser() user: User): Promise<any> {
    const data = await this.taskServiceClient.send('wbs.get', user).toPromise();

    return CommonResponse.createResponse<WbsGetResponseDto>({
      data,
      message: 'WBS 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'WBS 수정' })
  @ApiBody({ type: RequestWbsUpdateDto })
  @ApiResponse({ type: WbsGetResponseDto })
  @Patch('/:wbsId')
  public async update(@GetUser() user: User): Promise<any> {
    const data = await this.taskServiceClient
      .send('wbs.update', user)
      .toPromise();

    return CommonResponse.createResponse<WbsGetResponseDto>({
      data,
      message: 'WBS 수정 성공',
      statusCode: 200,
    });
  }
}
