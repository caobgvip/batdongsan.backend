import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Not, Repository } from 'typeorm';
import { plainToInstance } from "class-transformer";
import { StatusEnum } from 'src/enums/enums';
import { PropertySaleEntity } from "./entity/property-sale.entity";
import { PropertySaleReqDto, UpdatedPropertySaleReqDto } from "./dto/property-sale.req.dto";
import { PropertySaleResDto } from "./dto/property-sale.res.dto";
import { v4 as uuidv4 } from 'uuid';
import { FileEntity } from "src/cloudflare/entities/file.entity";
import { CloudflareService } from "src/cloudflare/cloudflare.service";
import { ConfigService } from "@nestjs/config";
import { AllConfigType } from "src/config/config.type";
import { PageOptionsDto } from "src/common/dto/offset-pagination/page-options.dto";
import { OffsetPaginationDto } from "src/common/dto/offset-pagination/offset-pagination.dto";
import { OffsetPaginatedDto } from "src/common/dto/offset-pagination/paginated.dto";

@Injectable()
export class PropertySaleService {
  constructor(
    @InjectRepository(PropertySaleEntity)
    private readonly propertiesSaleRepository: Repository<PropertySaleEntity>,
    @InjectRepository(FileEntity)
    private readonly fileRepository: Repository<FileEntity>,
    private readonly cloudflareService: CloudflareService,
    private readonly configService: ConfigService<AllConfigType>,
  ) {}

  async getAllPropertiesSale(pageOptions: PageOptionsDto): Promise<OffsetPaginatedDto<PropertySaleResDto>> {
    const queryBuilder = this.propertiesSaleRepository
      .createQueryBuilder('property')
      .where('property.status <> :status', { status: StatusEnum.DELETED })
      .leftJoinAndSelect('property.province', 'province')
      .leftJoinAndSelect('property.ward', 'ward')
      .orderBy('property.createdAt', 'ASC');

    if (pageOptions.keyword) {
      queryBuilder.andWhere(
        '(property.name LIKE :keyword OR property.description LIKE :keyword)',
        { keyword: `%${pageOptions.keyword}%` },
      );
    }

    const [properties, totalRecords] = await queryBuilder
      .skip(pageOptions.offset)
      .take(pageOptions.limit)
      .getManyAndCount();

    const data = plainToInstance(PropertySaleResDto, properties, {
      excludeExtraneousValues: true,
      enableImplicitConversion: true,
    });
    const pagination = new OffsetPaginationDto(totalRecords, pageOptions);

    return new OffsetPaginatedDto<PropertySaleResDto>(data, pagination);
  }

  async getPropertySaleById(id: string): Promise<PropertySaleResDto> {
    const queryBuilder = this.propertiesSaleRepository
      .createQueryBuilder('property')
      .where('property.id = :id', { id: id })
      .andWhere('property.status <> :status', { status: StatusEnum.DELETED })
      .leftJoinAndSelect('property.province', 'province')
      .leftJoinAndSelect('property.ward', 'ward');

    const property = await queryBuilder.getOne();

    if (!property) {
      throw new NotFoundException('Nhà đất bán không tồn tại');
    }

    const result = plainToInstance(PropertySaleResDto, property, {
      excludeExtraneousValues: true,
      enableImplicitConversion: true,
    });

    const fileIds = property.fileIds
      ? property.fileIds.split(',').map((x) => x.trim()).filter(Boolean)
      : [];

    if (fileIds.length > 0) {
      const files = await this.fileRepository.find({
        where: {
          id: In(fileIds),
        },
      });

      const cloudflareConfig = this.configService.get('cloudflare', {
        infer: true,
      });
      const publicUrlBase = cloudflareConfig?.publicUrl;

      result.images = files.map((file) =>
        publicUrlBase ? `${publicUrlBase}/${file.s3Key}` : file.s3Key,
      );
    } else {
      result.images = [];
    }

    return result as PropertySaleResDto;
  }

  async createPropertySale(dto: PropertySaleReqDto, files: Express.Multer.File[], userId: string): Promise<PropertySaleResDto> {
    const { name, description, price, pricePerMeter, area, bedroomNumber, facade, provinceId, wardId, address, category, legal } = dto;

    const uploadedFileIds: string[] = [];

    if (files && files.length > 0) {
      for (const file of files) {
        if (!file?.buffer) {
          throw new BadRequestException('File không hợp lệ');
        }

        const originalName = file.originalname || 'file';
        const ext = originalName.includes('.') ? originalName.split('.').pop() : '';
        const fileName = `${uuidv4()}${ext ? `.${ext}` : ''}`;
        const s3Key = `property-sale/${fileName}`;

        await this.cloudflareService.upload(
          s3Key,
          file.buffer,
          file.mimetype || 'application/octet-stream',
        );

        const fileEntity = new FileEntity({
          localPath: s3Key,
          fileName,
          fileSize: file.size || 0,
          originalName,
          mimeType: file.mimetype || 'application/octet-stream',
          ownerId: 'PROPERTY_SALE',
          s3Key,
          createdBy: userId,
          updatedBy: userId,
        });

        const savedFile = await this.fileRepository.save(fileEntity);
        uploadedFileIds.push(savedFile.id);
      }
    }

    const newPropertySale = new PropertySaleEntity({
      code: 'XXX-123',
      name,
      description,
      price,
      pricePerMeter,
      area,
      bedroomNumber,
      facade,
      provinceId,
      wardId,
      address,
      category,
      legal,
      status: StatusEnum.ACTIVE,
      fileIds: uploadedFileIds.join(','),
      createdBy: userId,
      updatedBy: userId,
    });

    await this.propertiesSaleRepository.save(newPropertySale);

    return plainToInstance(PropertySaleResDto, newPropertySale);
  }

  async updatePropertySale(dto: UpdatedPropertySaleReqDto, files: Express.Multer.File[], userId: string): Promise<PropertySaleResDto> {
    const { id, code, name, description, price, pricePerMeter, area, bedroomNumber, facade, provinceId, wardId, address, category, legal, fileIds } = dto;

    const propertySale = await this.propertiesSaleRepository.findOne({
      where: {
        id,
        status: Not(StatusEnum.DELETED),
      },
    });

    if (!propertySale) {
      throw new NotFoundException('Nhà đất bán không tồn tại');
    }

    // propertySale.code = code;
    propertySale.name = name;
    propertySale.description = description;
    propertySale.price = price;
    propertySale.pricePerMeter = pricePerMeter;
    propertySale.area = area;
    propertySale.bedroomNumber = bedroomNumber;
    propertySale.facade = facade;
    propertySale.provinceId = provinceId;
    propertySale.wardId = wardId;
    propertySale.address = address;
    propertySale.category = category;
    propertySale.legal = legal;
    propertySale.updatedBy = userId;

    const currentFileIds = propertySale.fileIds
      ? propertySale.fileIds.split(',').map((x) => x.trim()).filter(Boolean)
      : [];

    let keepFileIds: string[] = currentFileIds;

    if (fileIds && fileIds.trim().length > 0) {
      keepFileIds = fileIds.split(',').map((x) => x.trim()).filter(Boolean);
    }

    const newFileIds: string[] = [];

    if (files && files.length > 0) {
      for (const file of files) {
        if (!file?.buffer) {
          throw new BadRequestException('File không hợp lệ');
        }

        const originalName = file.originalname || 'file';
        const ext = originalName.includes('.') ? originalName.split('.').pop() : '';
        const fileName = `${uuidv4()}${ext ? `.${ext}` : ''}`;
        const s3Key = `property-sale/${fileName}`;

        await this.cloudflareService.upload(
          s3Key,
          file.buffer,
          file.mimetype || 'application/octet-stream',
        );

        const fileEntity = new FileEntity({
          localPath: s3Key,
          fileName,
          fileSize: file.size || 0,
          originalName,
          mimeType: file.mimetype || 'application/octet-stream',
          ownerId: 'PROPERTY_SALE',
          s3Key,
          createdBy: userId,
          updatedBy: userId,
        });

        const savedFile = await this.fileRepository.save(fileEntity);
        newFileIds.push(savedFile.id);
      }
    }

    const finalFileIds = Array.from(new Set([...keepFileIds, ...newFileIds]));
    propertySale.fileIds = finalFileIds.join(',');

    await this.propertiesSaleRepository.save(propertySale);

    return plainToInstance(PropertySaleResDto, propertySale);
  }

  async removePropertySale(id: string): Promise<void> {
    const propertySale = await this.propertiesSaleRepository.findOne({
      where: {
        id,
        status: Not(StatusEnum.DELETED),
      },
    });

    if (!propertySale) {
      throw new NotFoundException('Nhà đất bán không tồn tại');
    }

    propertySale.status = StatusEnum.DELETED;

    await this.propertiesSaleRepository.save(propertySale);
  }
}