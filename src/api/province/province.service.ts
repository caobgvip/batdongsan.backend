import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Not, Repository } from 'typeorm';
import { plainToInstance } from "class-transformer";
import { ProvinceEntity } from "./entities/province.entity";
import { WardEntity } from "./entities/ward.entity";
import { ProvinceTypeEnum, WardTypeEnum } from "src/enums/enums";
import { HttpService } from "@nestjs/axios";
import { firstValueFrom } from "rxjs";
import { PageOptionsDto } from "src/common/dto/offset-pagination/page-options.dto";
import { OffsetPaginatedDto } from "src/common/dto/offset-pagination/paginated.dto";
import { ProvinceResDto, WardResDto } from "./dto/province.res.dto";
import { OffsetPaginationDto } from "src/common/dto/offset-pagination/offset-pagination.dto";

@Injectable()
export class ProvinceService {
  constructor(
    @InjectRepository(ProvinceEntity)
    private readonly provinceRepository: Repository<ProvinceEntity>,
    @InjectRepository(WardEntity)
    private readonly wardRepository: Repository<WardEntity>,
    private readonly httpService: HttpService,
  ) {}

  async crawlProvince(userId: string): Promise<boolean> {
    const { data: provinces } = await firstValueFrom(
      this.httpService.get<
        Array<{
          code: number;
          codename: string;
          name: string;
          division_type: string;
        }>
      >('https://provinces.open-api.vn/api/v2/p/'),
    );

    if (!provinces || !Array.isArray(provinces)) {
      throw new BadRequestException('Không thể lấy danh sách tỉnh/thành phố từ API');
    }

    const provinceEntities = provinces.map(
      (province) =>
        this.provinceRepository.create({
          code: province.codename,
          name: province.name,
          provinceType: province.division_type === 'thành phố trung ương' ? ProvinceTypeEnum.CITY : ProvinceTypeEnum.PROVINCE,
          createdBy: userId,
          updatedBy: userId,
        }) as ProvinceEntity,
    );

    const savedProvinces = await this.provinceRepository.save(provinceEntities);

    const codenameToProvince = new Map<string, ProvinceEntity>();
    for (const province of savedProvinces) {
      codenameToProvince.set(province.code, province);
    }

    const wardEntities: WardEntity[] = [];

    for (const province of provinces) {
      const provinceEntity = codenameToProvince.get(province.codename);

      if (!provinceEntity) {
        continue;
      }

      const { data } = await firstValueFrom(
        this.httpService.get<{
          wards?: Array<{
            name: string;
            codename: string;
            division_type: string;
          }>;
        }>(`https://provinces.open-api.vn/api/v2/p/${province.code}?depth=2`),
      );

      if (!data.wards || !Array.isArray(data.wards)) {
        continue;
      }

      for (const ward of data.wards) {
        wardEntities.push(
          this.wardRepository.create({
            code: ward.codename,
            name: ward.name,
            wardType: ward.division_type === 'phường' ? WardTypeEnum.WARD : WardTypeEnum.COMMUNE,
            provinceId: provinceEntity.id,
            createdBy: userId,
            updatedBy: userId,
          }) as WardEntity,
        );
      }
    }

    if (wardEntities.length) {
      await this.wardRepository.save(wardEntities);
    }

    return true;
  }

  async getAllProvince(pageOptions: PageOptionsDto): Promise<OffsetPaginatedDto<ProvinceResDto>> {
    const queryBuilder = this.provinceRepository
      .createQueryBuilder('province')
      .orderBy('province.code', 'ASC');

    if (pageOptions.keyword) {
      queryBuilder.andWhere(
        '(province.name LIKE :keyword)',
        { keyword: `%${pageOptions.keyword}%` },
      );
    }

    const [provinces, totalRecords] = await queryBuilder
      .skip(pageOptions.offset)
      .take(pageOptions.limit)
      .getManyAndCount();

    const data = plainToInstance(ProvinceResDto, provinces);
    const pagination = new OffsetPaginationDto(totalRecords, pageOptions);

    return new OffsetPaginatedDto<ProvinceResDto>(data, pagination);
  }

  async getAllWardByProvince(provinceId: string, pageOptions: PageOptionsDto): Promise<OffsetPaginatedDto<WardResDto>> {
    const queryBuilder = this.wardRepository
      .createQueryBuilder('ward')
      .where('ward.provinceId = :provinceId', { provinceId: provinceId })
      .orderBy('ward.code', 'ASC');

    if (pageOptions.keyword) {
      queryBuilder.andWhere(
        '(ward.name LIKE :keyword)',
        { keyword: `%${pageOptions.keyword}%` },
      );
    }

    const [wards, totalRecords] = await queryBuilder
      .skip(pageOptions.offset)
      .take(pageOptions.limit)
      .getManyAndCount();

    const data = plainToInstance(WardResDto, wards);
    const pagination = new OffsetPaginationDto(totalRecords, pageOptions);

    return new OffsetPaginatedDto<WardResDto>(data, pagination);
  }
}