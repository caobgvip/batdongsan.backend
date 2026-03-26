import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Not, Repository } from 'typeorm';
import { plainToInstance } from "class-transformer";
import { StatusEnum } from 'src/enums/enums';
import { PropertyRentEntity } from "./entity/property-rent.entity";
import { PropertyRentReqDto, UpdatedPropertyRentReqDto } from "./dto/property-rent.req.dto";
import { PropertyRentResDto } from "./dto/property-rent.res.dto";
import { CloudflareService } from "src/cloudflare/cloudflare.service";
import { FileEntity } from "src/cloudflare/entities/file.entity";
import { ConfigService } from "@nestjs/config";
import { AllConfigType } from "src/config/config.type";
import { v4 as uuidv4 } from 'uuid';
import { PageOptionsDto } from "src/common/dto/offset-pagination/page-options.dto";
import { OffsetPaginationDto } from "src/common/dto/offset-pagination/offset-pagination.dto";
import { OffsetPaginatedDto } from "src/common/dto/offset-pagination/paginated.dto";

@Injectable()
export class PropertyRentService {
  constructor(
    @InjectRepository(PropertyRentEntity)
    private readonly propertyRentRepository: Repository<PropertyRentEntity>,
    @InjectRepository(FileEntity)
    private readonly fileRepository: Repository<FileEntity>,
    private readonly cloudflareService: CloudflareService,
    private readonly configService: ConfigService<AllConfigType>,
  ) {}

  async getAllPropertiesRent(pageOptions: PageOptionsDto): Promise<OffsetPaginatedDto<PropertyRentResDto>> {
    const queryBuilder = this.propertyRentRepository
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

    const data = plainToInstance(PropertyRentResDto, properties, {
      excludeExtraneousValues: true,
      enableImplicitConversion: true,
    });
    const pagination = new OffsetPaginationDto(totalRecords, pageOptions);

    return new OffsetPaginatedDto<PropertyRentResDto>(data, pagination);
  }

  async getPropertyRentById(id: string): Promise<PropertyRentResDto> {
    const queryBuilder = this.propertyRentRepository
      .createQueryBuilder('property')
      .where('property.id = :id', { id: id })
      .andWhere('property.status <> :status', { status: StatusEnum.DELETED })
      .leftJoinAndSelect('property.province', 'province')
      .leftJoinAndSelect('property.ward', 'ward');

    const property = await queryBuilder.getOne();

    if (!property) {
      throw new NotFoundException('Nhà cho thuê không tồn tại');
    }

    const result = plainToInstance(PropertyRentResDto, property, {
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

    return result as PropertyRentResDto;
  }

  async createPropertyRent(dto: PropertyRentReqDto, files: Express.Multer.File[], userId: string): Promise<PropertyRentResDto> {
    const { name, description, price, pricePerMonth, area, bedroomNumber, provinceId, wardId, address, category } = dto;

    const uploadedFileIds: string[] = [];

    if (files && files.length > 0) {
      for (const file of files) {
        if (!file?.buffer) {
          throw new BadRequestException('File không hợp lệ');
        }

        const originalName = file.originalname || 'file';
        const ext = originalName.includes('.') ? originalName.split('.').pop() : '';
        const fileName = `${uuidv4()}${ext ? `.${ext}` : ''}`;
        const s3Key = `property-rent/${fileName}`;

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
          ownerId: 'PROPERTY_RENT',
          s3Key,
          createdBy: userId,
          updatedBy: userId,
        });

        const savedFile = await this.fileRepository.save(fileEntity);
        uploadedFileIds.push(savedFile.id);
      }
    }

    const newPropertyRent = new PropertyRentEntity({
      code: 'XXX-123',
      name,
      description,
      price,
      pricePerMonth,
      area,
      bedroomNumber,
      provinceId,
      wardId,
      address,
      category,
      fileIds: uploadedFileIds.join(','),
      status: StatusEnum.ACTIVE,
      createdBy: userId,
      updatedBy: userId,
    });

    await this.propertyRentRepository.save(newPropertyRent);

    return plainToInstance(PropertyRentResDto, newPropertyRent, {
      excludeExtraneousValues: true,
      enableImplicitConversion: true,
    });
  }

  async updatePropertyRent(dto: UpdatedPropertyRentReqDto, files: Express.Multer.File[], userId: string): Promise<PropertyRentResDto> {
    const { id, code, name, description, price, pricePerMonth, area, bedroomNumber, provinceId, wardId, address, category, fileIds } = dto;

    const propertyRent = await this.propertyRentRepository.findOne({
      where: {
        id,
        status: Not(StatusEnum.DELETED),
      },
    });

    if (!propertyRent) {
      throw new NotFoundException('Nhà cho thuê không tồn tại');
    }

    // propertyRent.code = code;
    propertyRent.name = name;
    propertyRent.description = description;
    propertyRent.price = price;
    propertyRent.pricePerMonth = pricePerMonth;
    propertyRent.area = area;
    propertyRent.bedroomNumber = bedroomNumber;
    propertyRent.provinceId = provinceId;
    propertyRent.wardId = wardId;
    propertyRent.address = address;
    propertyRent.category = category;
    propertyRent.updatedBy = userId;

    const currentFileIds = propertyRent.fileIds
      ? propertyRent.fileIds.split(',').map((x) => x.trim()).filter(Boolean)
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
        const s3Key = `property-rent/${fileName}`;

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
          ownerId: 'PROPERTY_RENT',
          s3Key,
          createdBy: userId,
          updatedBy: userId,
        });

        const savedFile = await this.fileRepository.save(fileEntity);
        newFileIds.push(savedFile.id);
      }
    }

    const finalFileIds = Array.from(new Set([...keepFileIds, ...newFileIds]));
    propertyRent.fileIds = finalFileIds.join(',');

    await this.propertyRentRepository.save(propertyRent);

    return plainToInstance(PropertyRentResDto, propertyRent, {
      excludeExtraneousValues: true,
      enableImplicitConversion: true,
    });
  }

  async removePropertyRent(id: string): Promise<void> {
    const propertyRent = await this.propertyRentRepository.findOne({
      where: {
        id,
        status: Not(StatusEnum.DELETED),
      },
    });

    if (!propertyRent) {
      throw new NotFoundException('Nhà cho thuê không tồn tại');
    }

    propertyRent.status = StatusEnum.DELETED;

    await this.propertyRentRepository.save(propertyRent);
  }
}