import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PropertyRentService } from './property-rent.service';
import { PropertyRentController } from './property-rent.controller';
import { PropertyRentEntity } from './entity/property-rent.entity';
import { FileEntity } from 'src/cloudflare/entities/file.entity';
import { CloudflareModule } from 'src/cloudflare/cloudflare.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([PropertyRentEntity, FileEntity]),
    CloudflareModule,
  ],
  controllers: [PropertyRentController],
  providers: [PropertyRentService],
  exports: [PropertyRentService],
})
export class PropertyRentModule {}
