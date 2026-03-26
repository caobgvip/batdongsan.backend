import {
    Body,
    Controller,
    Delete,
    Get,
    HttpStatus,
    Param,
    Post,
    Put,
    Query,
    UploadedFile,
    UseInterceptors,
  } from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ApiAuth } from 'src/decorators/http.decorator';
import { ApiResponseDto } from 'src/common/dto/response.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { JwtPayloadType } from '../auth/types/jwt-payload.type';
import { PostService } from './post.service';
import { PostReqDto, PublishPostReqDto } from './dto/post.req.dto';
import { PostResDto, UploadFileResDto } from './dto/post.res.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { CanCreate, CanDelete, CanList, CanUpdate } from 'src/decorators/permission.decorator';
import { PageOptionsDto } from 'src/common/dto/offset-pagination/page-options.dto';
import { OffsetPaginatedDto } from 'src/common/dto/offset-pagination/paginated.dto';

@Controller('post')
@ApiTags('Post')
export class PostController {
  constructor(private readonly postService: PostService) {}

  @Get('/get-all')
  @ApiAuth({
    type: PostResDto,
    summary: 'Lấy tất cả các bài viết',
    statusCode: HttpStatus.OK,
  })
  @CanList('post')
  @ApiQuery({ name: 'keyword', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getAllPosts(@Query() pageOptions: PageOptionsDto): Promise<ApiResponseDto<OffsetPaginatedDto<PostResDto>>> {
    const data = await this.postService.getAllPost(pageOptions);
    return ApiResponseDto.success(data, 'Lấy tất cả bài viết thành công');
  }

  @Post('/upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiAuth({
    type: UploadFileResDto,
    summary: 'Tải lên file cho bài viết',
    statusCode: HttpStatus.CREATED,
  })
  @CanCreate('post')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'File cần tải lên',
        },
      },
    },
  })
  async uploadFile(@UploadedFile() file: Express.Multer.File, @CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<UploadFileResDto>> {
    const data = await this.postService.uploadFileForPost(file, user.id);
    return ApiResponseDto.success(data, 'Tải lên file cho bài viết thành công');
  }

  @Post('/create')
  @ApiAuth({
    type: PostResDto,
    summary: 'Tạo bài viết',
    statusCode: HttpStatus.CREATED,
  })
  @CanCreate('post')
  async createPost(@Body() createPostDto: PostReqDto, @CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<PostResDto>> {
    const data = await this.postService.createPost(createPostDto, user.id);
    return ApiResponseDto.success(data, 'Tạo bài viết thành công');
  }

  @Put('/publish')
  @ApiAuth({
    type: PostResDto,
    summary: 'Xuất bản bài viết',
    statusCode: HttpStatus.OK,
  })
  @CanUpdate('post')
  async publishPost(@Body() publishPostDto: PublishPostReqDto, @CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<PostResDto>> {
    const data = await this.postService.publishPost(publishPostDto, user.id);
    return ApiResponseDto.success(data, 'Xuất bản bài viết thành công');
  }

  @Delete('/remove/:id')
  @ApiAuth({
    summary: 'Gỡ bài viết',
    statusCode: HttpStatus.OK,
  })
  @CanDelete('post')
  async removePost(@Param('id') id: string): Promise<ApiResponseDto<void>> {
    await this.postService.removePost(id);
    return ApiResponseDto.success(undefined, 'Gỡ bài viết thành công');
  }
}
  