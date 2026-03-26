import { Injectable, Logger } from '@nestjs/common';
import {
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  DeleteObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import { AllConfigType } from 'src/config/config.type';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import internal from 'stream';

@Injectable()
export class CloudflareService {
  private readonly logger = new Logger(CloudflareService.name);
  private s3Client: S3Client;
  private defaultBucket: string;

  constructor(private configService: ConfigService<AllConfigType>) {
    const cloudflareConfig = this.configService.getOrThrow('cloudflare', { infer: true });

    this.s3Client = new S3Client({
      endpoint: cloudflareConfig.endpoint,
      region: cloudflareConfig.region || 'auto',
      credentials: {
        accessKeyId: cloudflareConfig.accessKeyId,
        secretAccessKey: cloudflareConfig.secretAccessKey,
      },
    });

    this.defaultBucket = cloudflareConfig.bucketName || 'default-bucket';
    this.logger.log(
      `CloudflareService initialized with bucket: ${this.defaultBucket}`,
    );
  }

  async upload(key: string, buffer: Buffer, mimetype: string): Promise<string> {
    try {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.defaultBucket,
          Key: key,
          Body: buffer,
          ContentType: mimetype,
        }),
      );
      return key;
    } catch (error) {
      throw new Error(`Upload failed: ${error.message}`);
    }
  }

  async presignedUrl(name: string, expired?: number): Promise<string> {
    try {
      await this.s3Client.send(
        new HeadObjectCommand({
          Bucket: this.defaultBucket,
          Key: name,
        }),
      );
    } catch (err) {
      throw new Error(`Fail to get file: ${err.message}`);
    }

    const url = await getSignedUrl(
      this.s3Client,
      new GetObjectCommand({
        Bucket: this.defaultBucket,
        Key: name,
      }),
      { expiresIn: expired || 600 }, // default 10 phút
    );

    return url;
  }

  async download(name: string): Promise<{ stream: internal.Readable; mimeType?: string }> {
    const data = await this.s3Client.send(
      new GetObjectCommand({
        Bucket: this.defaultBucket,
        Key: name,
      }),
    );
    return {
      stream: data.Body as internal.Readable,
      mimeType: data.ContentType,
    };
  }

  async delete(name: string): Promise<void> {
    try {
      await this.s3Client.send(
        new DeleteObjectCommand({
          Bucket: this.defaultBucket,
          Key: name,
        }),
      );
    } catch (error: any) {
      this.logger.error(`Delete failed for key ${name}: ${error.message}`);
      throw new Error(`Delete failed: ${error.message}`);
    }
  }
}
