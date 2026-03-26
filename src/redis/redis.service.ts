import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AllConfigType } from 'src/config/config.type';
import { RedisConfig } from './config/redis-config.type';
import { Redis } from '@upstash/redis';

@Injectable()
export class RedisService {
  private readonly logger = new Logger(RedisService.name);
  private readonly config: RedisConfig;
  private readonly client: Redis;

  constructor(
    private readonly configService: ConfigService<AllConfigType>,
  ) {
    this.config = this.configService.getOrThrow('redis', { infer: true });
    this.client = new Redis({
      url: this.config.restUrl,
      token: this.config.restToken,
    });
  }

  async incr(key: string): Promise<number> {
    const result = await this.client.incr(key);
    return typeof result === 'number' ? result : 0;
  }

  async get(key: string): Promise<string | null> {
    const result = await this.client.get<string | null>(key);
    return result ?? null;
  }

  async del(key: string): Promise<number> {
    const result = await this.client.del(key);
    return typeof result === 'number' ? result : 0;
  }

  private buildPostViewKey(postId: string): string {
    return `post:${postId}:views`;
  }

  async incrementPostView(postId: string): Promise<number> {
    const key = this.buildPostViewKey(postId);
    return this.incr(key);
  }

  async getPostViewCount(postId: string): Promise<number> {
    const key = this.buildPostViewKey(postId);
    const raw = await this.get(key);

    if (!raw) {
      return 0;
    }

    const parsed = parseInt(raw, 10);
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  async resetPostView(postId: string): Promise<void> {
    const key = this.buildPostViewKey(postId);
    await this.del(key);
  }

  async getAllPostViewKeys(): Promise<string[]> {
    try {
      const keys = await this.client.keys('post:*:views');
      return keys ?? [];
    } catch (error: any) {
      this.logger.error(
        `Redis command KEYS failed: ${
          error?.response?.data ? JSON.stringify(error.response.data) : error?.message
        }`,
      );
      return [];
    }
  }
}

