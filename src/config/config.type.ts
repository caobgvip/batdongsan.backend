import { AuthConfig } from '../api/auth/config/auth-config.type';
import { CloudflareConfig } from '../cloudflare/config/cloudflare-config.type';
import { DatabaseConfig } from '../database/config/database-config.type';
import { RedisConfig } from '../redis/config/redis-config.type';
import { AppConfig } from './app-config.type';

export type AllConfigType = {
  auth: AuthConfig;
  app: AppConfig;
  cloudflare: CloudflareConfig;
  database: DatabaseConfig;
  redis: RedisConfig;
};
