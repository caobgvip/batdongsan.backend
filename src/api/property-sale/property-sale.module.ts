import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PropertySaleService } from './property-sale.service';
import { PropertySaleController } from './property-sale.controller';
import { PropertySaleEntity } from './entity/property-sale.entity';
import { FileEntity } from 'src/cloudflare/entities/file.entity';
import { CloudflareModule } from 'src/cloudflare/cloudflare.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([PropertySaleEntity, FileEntity]),
    CloudflareModule,
  ],
  controllers: [PropertySaleController],
  providers: [PropertySaleService],
  exports: [PropertySaleService],
})
export class PropertySaleModule {}
