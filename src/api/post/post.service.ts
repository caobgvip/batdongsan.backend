import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Not, Repository } from 'typeorm';
import { plainToInstance } from "class-transformer";
import { PostStatusEnum } from 'src/enums/enums';
import { PostEntity } from "./entities/post.entity";
import { PostReqDto, PublishPostReqDto } from "./dto/post.req.dto";
import { PostResDto, UploadFileResDto } from "./dto/post.res.dto";
import { CloudflareService } from "src/cloudflare/cloudflare.service";
import { FileEntity } from "src/cloudflare/entities/file.entity";
import { ConfigService } from "@nestjs/config";
import { AllConfigType } from "src/config/config.type";
import { v4 as uuidv4 } from 'uuid';
import { RedisService } from "src/redis/redis.service";
import { PageOptionsDto } from "src/common/dto/offset-pagination/page-options.dto";
import { OffsetPaginationDto } from "src/common/dto/offset-pagination/offset-pagination.dto";
import { OffsetPaginatedDto } from "src/common/dto/offset-pagination/paginated.dto";

@Injectable()
export class PostService {
  constructor(
    @InjectRepository(PostEntity)
    private readonly postRepository: Repository<PostEntity>,
    @InjectRepository(FileEntity)
    private readonly fileRepository: Repository<FileEntity>,
    private readonly cloudflareService: CloudflareService,
    private readonly configService: ConfigService<AllConfigType>,
    private readonly redisService: RedisService,
  ) {}

  async getAllPost(pageOptions: PageOptionsDto): Promise<OffsetPaginatedDto<PostResDto>> {
    const queryBuilder = this.postRepository
      .createQueryBuilder('post')
      .where('post.status <> :status', { status: PostStatusEnum.DELETED })
      .orderBy('post.createdAt', 'DESC');

    if (pageOptions.keyword) {
      queryBuilder.andWhere(
        '(post.title LIKE :keyword)',
        { keyword: `%${pageOptions.keyword}%` },
      );
    }

    const [posts, totalRecords] = await queryBuilder
      .skip(pageOptions.offset)
      .take(pageOptions.limit)
      .getManyAndCount();

    const data = plainToInstance(PostResDto, posts);
    const pagination = new OffsetPaginationDto(totalRecords, pageOptions);

    return new OffsetPaginatedDto<PostResDto>(data, pagination);
  }

  async getPostById(id: string): Promise<PostResDto> {
    const post = await this.postRepository.findOne({
      where: {
        id,
        status: Not(PostStatusEnum.DELETED),
      },
    });

    if (!post) {
      throw new NotFoundException('Bài viết không tồn tại');
    }

    await this.redisService.incrementPostView(id);

    return plainToInstance(PostResDto, post);
  }

  async uploadFileForPost(file: Express.Multer.File, userId: string): Promise<UploadFileResDto> {
    if (!file?.buffer) {
      throw new BadRequestException('File không hợp lệ');
    }

    const originalName = file.originalname || 'file';
    const ext = originalName.includes('.') ? originalName.split('.').pop() : '';
    const fileName = `${uuidv4()}${ext ? `.${ext}` : ''}`;
    const s3Key = `posts/${fileName}`;

    await this.cloudflareService.upload(s3Key, file.buffer, file.mimetype || 'application/octet-stream');

    const fileEntity = new FileEntity({
      localPath: s3Key,
      fileName,
      fileSize: file.size || 0,
      originalName,
      mimeType: file.mimetype || 'application/octet-stream',
      ownerId: "POSTS",
      s3Key,
      createdBy: userId,
      updatedBy: userId,
    });

    await this.fileRepository.save(fileEntity);

    const cloudflareConfig = this.configService.get('cloudflare', { infer: true });
    const publicUrl = cloudflareConfig?.publicUrl
      ? `${cloudflareConfig.publicUrl}/${s3Key}`
      : undefined;

    return plainToInstance(UploadFileResDto, {
      ...fileEntity,
      url: publicUrl,
    });
  }

  async createPost(dto: PostReqDto, userId: string): Promise<PostResDto> {
    const { title, slug, contentJson, contentHtml, status } = dto;

    const newPost = new PostEntity({
      title,
      slug,
      contentJson,
      contentHtml,
      authorId: userId,
      status,
      createdBy: userId,
      updatedBy: userId,
    });

    await this.postRepository.save(newPost);

    return plainToInstance(PostResDto, newPost);
  }

  async publishPost(dto: PublishPostReqDto, userId: string): Promise<PostResDto> {
    const { id, status } = dto;

    const post = await this.postRepository.findOne({
      where: {
        id,
        status: Not(PostStatusEnum.DELETED),
      },
    });

    if (!post) {
      throw new NotFoundException('Bài viết không tồn tại');
    }

    post.status = status;
    post.updatedBy = userId;

    await this.postRepository.save(post);

    return plainToInstance(PostResDto, post);
  }

  async commitAllPostViewsFromRedis(): Promise<void> {
    const keys = await this.redisService.getAllPostViewKeys();

    if (!keys.length) {
      return;
    }

    for (const key of keys) {
      const parts = key.split(':');
      const postId = parts[1];

      if (!postId) {
        continue;
      }

      // Lấy số view increment từ Redis
      const increment = await this.redisService.getPostViewCount(postId);
      if (!increment || increment <= 0) {
        continue;
      }

      // Kiểm tra post có tồn tại và không bị DELETED
      const post = await this.postRepository.findOne({
        where: {
          id: postId,
          status: Not(PostStatusEnum.DELETED),
        },
      });

      if (!post) {
        continue;
      }
  
      await this.postRepository.increment({ id: postId }, 'views', increment);
      await this.redisService.resetPostView(postId);
    }
  }

  async removePost(id: string): Promise<void> {
    const post = await this.postRepository.findOne({
      where: {
        id,
        status: Not(PostStatusEnum.DELETED),
      },
    });

    if (!post) {
      throw new NotFoundException('Bài viết không tồn tại');
    }

    post.status = PostStatusEnum.DELETED;

    await this.postRepository.save(post);
  }
}