import validateConfig from '../../utils/validate-config';
import { registerAs } from '@nestjs/config';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { RedisConfig } from './redis-config.type';

class EnvironmentVariablesValidator {
  @IsString()
  UPSTASH_REDIS_REST_URL: string;

  @IsString()
  UPSTASH_REDIS_REST_TOKEN: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  REDIS_DEFAULT_TTL: number;
}

export default registerAs<RedisConfig>('redis', () => {
  console.info(`Register RedisConfig from environment variables`);
  validateConfig(process.env, EnvironmentVariablesValidator);

  return {
    restUrl: process.env.UPSTASH_REDIS_REST_URL!,
    restToken: process.env.UPSTASH_REDIS_REST_TOKEN!,
    defaultTtl: process.env.REDIS_DEFAULT_TTL
      ? parseInt(process.env.REDIS_DEFAULT_TTL, 10)
      : undefined,
  };
});

