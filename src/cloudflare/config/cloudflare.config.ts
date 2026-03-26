import validateConfig from '../../utils/validate-config';
import { registerAs } from '@nestjs/config';
import { IsOptional, IsString } from 'class-validator';
import { CloudflareConfig } from './cloudflare-config.type';

class EnvironmentVariablesValidator {
  @IsString()
  CLOUDFLARE_R2_ACCOUNT_ID: string;

  @IsString()
  CLOUDFLARE_R2_ACCESS_KEY_ID: string;

  @IsString()
  CLOUDFLARE_R2_SECRET_ACCESS_KEY: string;

  @IsString()
  CLOUDFLARE_R2_BUCKET_NAME: string;

  @IsString()
  @IsOptional()
  CLOUDFLARE_R2_REGION: string;

  @IsString()
  @IsOptional()
  CLOUDFLARE_R2_PUBLIC_URL: string;
}

export default registerAs<CloudflareConfig>('cloudflare', () => {
  console.info(`Register CloudflareConfig from environment variables`);
  validateConfig(process.env, EnvironmentVariablesValidator);

  const accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID!;
  const region = process.env.CLOUDFLARE_R2_REGION || 'auto';
  const endpoint = `https://${accountId}.r2.cloudflarestorage.com`;

  return {
    accountId,
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY!,
    bucketName: process.env.CLOUDFLARE_R2_BUCKET_NAME!,
    region,
    endpoint,
    publicUrl: process.env.CLOUDFLARE_R2_PUBLIC_URL,
  };
});
