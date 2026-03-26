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
import { PropertyRentService } from './property-rent.service';
import { PropertyRentReqDto, UpdatedPropertyRentReqDto } from './dto/property-rent.req.dto';
import { PropertyRentResDto } from './dto/property-rent.res.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CanCreate, CanDelete, CanList, CanRead, CanUpdate } from 'src/decorators/permission.decorator';
import { PageOptionsDto } from 'src/common/dto/offset-pagination/page-options.dto';
import { OffsetPaginatedDto } from 'src/common/dto/offset-pagination/paginated.dto';

@Controller('property-rent')
@ApiTags('Property Rent')
export class PropertyRentController {
  constructor(private readonly PropertyRentService: PropertyRentService) {}

  @Get('/get-all')
  @ApiAuth({
    type: PropertyRentResDto,
    summary: 'Lấy tất cả các nhà cho thuê',
    statusCode: HttpStatus.OK,
  })
  @CanList('property-rent')
  @ApiQuery({ name: 'keyword', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getAllPropertyRents(@Query() pageOptions: PageOptionsDto): Promise<ApiResponseDto<OffsetPaginatedDto<PropertyRentResDto>>> {
    const data = await this.PropertyRentService.getAllPropertiesRent(pageOptions);
    return ApiResponseDto.success(data, 'Lấy tất cả nhà cho thuê thành công');
  }

  @Get('/:id')
  @ApiAuth({
    type: PropertyRentResDto,
    summary: 'Lấy chi tiết nhà cho thuê',
    statusCode: HttpStatus.OK,
  })
  @CanRead('property-rent')
  async getPropertyRentById(@Param('id') id: string): Promise<ApiResponseDto<PropertyRentResDto>> {
    const data = await this.PropertyRentService.getPropertyRentById(id);
    return ApiResponseDto.success(data, 'Lấy chi tiết nhà cho thuê thành công');
  }

  @Post('/create')
  @UseInterceptors(FilesInterceptor('files'))
  @ApiAuth({
    type: PropertyRentResDto,
    summary: 'Tạo nhà cho thuê',
    statusCode: HttpStatus.CREATED,
  })
  @CanCreate('property-rent')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        description: { type: 'string' },
        price: { type: 'string' },
        pricePerMonth: { type: 'string' },
        area: { type: 'string' },
        bedroomNumber: { type: 'string' },
        provinceId: { type: 'string' },
        wardId: { type: 'string' },
        address: { type: 'string' },
        category: { type: 'number' },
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
  async createPropertyRent(
    @Body() createPropertyRentDto: PropertyRentReqDto,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentUser() user: JwtPayloadType,
  ): Promise<ApiResponseDto<PropertyRentResDto>> {
    const data = await this.PropertyRentService.createPropertyRent(createPropertyRentDto, files, user.id);
    return ApiResponseDto.success(data, 'Tạo nhà cho thuê thành công');
  }

  @Put('/update')
  @UseInterceptors(FilesInterceptor('files'))
  @ApiAuth({
    type: PropertyRentResDto,
    summary: 'Cập nhật nhà cho thuê',
    statusCode: HttpStatus.OK,
  })
  @CanUpdate('property-rent')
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
        pricePerMonth: { type: 'string' },
        area: { type: 'string' },
        bedroomNumber: { type: 'string' },
        provinceId: { type: 'string' },
        wardId: { type: 'string' },
        address: { type: 'string' },
        category: { type: 'number' },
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
  async updatePropertyRent(
    @Body() updatePropertyRentDto: UpdatedPropertyRentReqDto,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentUser() user: JwtPayloadType,
  ): Promise<ApiResponseDto<PropertyRentResDto>> {
    const data = await this.PropertyRentService.updatePropertyRent(updatePropertyRentDto, files, user.id);
    return ApiResponseDto.success(data, 'Cập nhật nhà cho thuê thành công');
  }

  @Delete('/remove/:id')
  @ApiAuth({
    summary: 'Xóa nhà cho thuê',
    statusCode: HttpStatus.OK,
  })
  @CanDelete('property-rent')
  async removePropertyRent(@Param('id') id: string): Promise<ApiResponseDto<void>> {
    await this.PropertyRentService.removePropertyRent(id);
    return ApiResponseDto.success(undefined, 'Xóa nhà cho thuê thành công');
  }
}
