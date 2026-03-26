import { Module } from '@nestjs/common';
import { CloudflareModule } from 'src/cloudflare/cloudflare.module';
import { FileController } from './file.controller';

@Module({
  imports: [CloudflareModule],
  controllers: [FileController],
})
export class FileModule {}
