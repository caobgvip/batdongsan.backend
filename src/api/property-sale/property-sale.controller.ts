import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ApiAuth } from 'src/decorators/http.decorator';
import { ApiResponseDto } from 'src/common/dto/response.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { JwtPayloadType } from '../auth/types/jwt-payload.type';
import { PropertySaleService } from './property-sale.service';
import { PropertySaleResDto } from './dto/property-sale.res.dto';
import { PropertySaleReqDto, UpdatedPropertySaleReqDto } from './dto/property-sale.req.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CanCreate, CanDelete, CanList, CanRead, CanUpdate } from 'src/decorators/permission.decorator';
import { PageOptionsDto } from 'src/common/dto/offset-pagination/page-options.dto';
import { OffsetPaginatedDto } from 'src/common/dto/offset-pagination/paginated.dto';

@Controller('property-sale')
@ApiTags('Property Sale')
export class PropertySaleController {
  constructor(private readonly PropertySaleService: PropertySaleService) {}

  @Get('/get-all')
  @ApiAuth({
    type: PropertySaleResDto,
    summary: 'Lấy tất cả các nhà đất bán',
    statusCode: HttpStatus.OK,
  })
  @CanList('property-sale')
  @ApiQuery({ name: 'keyword', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getAllPropertySales(@Query() pageOptions: PageOptionsDto): Promise<ApiResponseDto<OffsetPaginatedDto<PropertySaleResDto>>> {
    const data = await this.PropertySaleService.getAllPropertiesSale(pageOptions);
    return ApiResponseDto.success(data, 'Lấy tất cả nhà đất bán thành công');
  }

  @Get('/:id')
  @ApiAuth({
    type: PropertySaleResDto,
    summary: 'Lấy chi tiết nhà đất bán',
    statusCode: HttpStatus.OK,
  })
  @CanRead('property-sale')
  async getPropertySaleById(@Param('id') id: string): Promise<ApiResponseDto<PropertySaleResDto>> {
    const data = await this.PropertySaleService.getPropertySaleById(id);
    return ApiResponseDto.success(data, 'Lấy chi tiết nhà đất bán thành công');
  }

  @Post('/create')
  @UseInterceptors(FilesInterceptor('files'))
  @ApiAuth({
    type: PropertySaleResDto,
    summary: 'Tạo nhà đất bán',
    statusCode: HttpStatus.CREATED,
  })
  @CanCreate('property-sale')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        description: { type: 'string' },
        price: { type: 'string' },
        pricePerMeter: { type: 'string' },
        area: { type: 'string' },
        bedroomNumber: { type: 'string' },
        facade: { type: 'string' },
        provinceId: { type: 'string' },
        wardId: { type: 'string' },
        address: { type: 'string' },
        category: { type: 'number' },
        legal: { type: 'string' },
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    },
  })
  async createPropertySale(
    @Body() createPropertySaleDto: PropertySaleReqDto,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentUser() user: JwtPayloadType,
  ): Promise<ApiResponseDto<PropertySaleResDto>> {
    const data = await this.PropertySaleService.createPropertySale(createPropertySaleDto, files, user.id);
    return ApiResponseDto.success(data, 'Tạo nhà đất bán thành công');
  }

  @Put('/update')
  @UseInterceptors(FilesInterceptor('files'))
  @ApiAuth({
    type: PropertySaleResDto,
    summary: 'Cập nhật nhà đất bán',
    statusCode: HttpStatus.OK,
  })
  @CanUpdate('property-sale')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        code: { type: 'string' },
        name: { type: 'string' },
        description: { type: 'string' },
        price: { type: 'string' },
        pricePerMeter: { type: 'string' },
        area: { type: 'string' },
        bedroomNumber: { type: 'string' },
        facade: { type: 'string' },
        provinceId: { type: 'string' },
        wardId: { type: 'string' },
        address: { type: 'string' },
        category: { type: 'number' },
        legal: { type: 'string' },
        fileIds: {
          type: 'string',
          description: 'Danh sách ID file cần giữ lại',
        },
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    },
  })
  async updatePropertySale(
    @Body() updatePropertySaleDto: UpdatedPropertySaleReqDto,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentUser() user: JwtPayloadType,
  ): Promise<ApiResponseDto<PropertySaleResDto>> {
    const data = await this.PropertySaleService.updatePropertySale(updatePropertySaleDto, files, user.id);
    return ApiResponseDto.success(data, 'Cập nhật nhà đất bán thành công');
  }

  @Delete('/remove/:id')
  @ApiAuth({
    summary: 'Xóa nhà đất bán',
    statusCode: HttpStatus.OK,
  })
  @CanDelete('property-sale')
  async removePropertySale(@Param('id') id: string): Promise<ApiResponseDto<void>> {
    await this.PropertySaleService.removePropertySale(id);
    return ApiResponseDto.success(undefined, 'Xóa nhà đất bán thành công');
  }
}
