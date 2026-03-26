import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PostService } from 'src/api/post/post.service';

@Injectable()
export class PostViewCronService {
  private readonly logger = new Logger(PostViewCronService.name);

  constructor(private readonly postService: PostService) {}

  // Chạy mỗi 5 phút, vào giây 0
  @Cron('0 */5 * * * *')
  async handleCron(): Promise<void> {
    await this.postService.commitAllPostViewsFromRedis();
    this.logger.log('Committing post views from Redis to database');
  }
}

