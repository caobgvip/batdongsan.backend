import { Module } from '@nestjs/common';
import { PostModule } from 'src/api/post/post.module';
import { PostViewCronService } from './post-view-cron.service';

@Module({
  imports: [PostModule],
  providers: [PostViewCronService],
})
export class CronModule {}

