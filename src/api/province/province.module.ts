import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProvinceEntity } from './entities/province.entity';
import { WardEntity } from './entities/ward.entity';
import { HttpModule } from '@nestjs/axios';
import { ProvinceController } from './province.controller';
import { ProvinceService } from './province.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProvinceEntity, WardEntity]),
    HttpModule,
  ],
  controllers: [ProvinceController],
  providers: [ProvinceService],
  exports: [ProvinceService],
})
export class ProvinceModule {}
