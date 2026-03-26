import { Controller, Get, HttpStatus, Param, Post, Query } from "@nestjs/common";
import { ProvinceService } from "./province.service";
import { ApiQuery, ApiTags } from "@nestjs/swagger";
import { ApiAuth } from "src/decorators/http.decorator";
import { ApiResponseDto } from "src/common/dto/response.dto";
import { CurrentUser } from "src/decorators/current-user.decorator";
import { JwtPayloadType } from "../auth/types/jwt-payload.type";
import { PageOptionsDto } from "src/common/dto/offset-pagination/page-options.dto";
import { OffsetPaginatedDto } from "src/common/dto/offset-pagination/paginated.dto";
import { ProvinceResDto, WardResDto } from "./dto/province.res.dto";

@Controller('province')
@ApiTags('Province')
export class ProvinceController {
  constructor(
    private readonly provinceService: ProvinceService,
  ) {}

  @Post('crawl')
  @ApiAuth({
    summary: 'Crawl province',
    statusCode: HttpStatus.OK,
  })
  async crawlProvince(@CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<boolean>> {
    const data = await this.provinceService.crawlProvince(user.id);
    return ApiResponseDto.success(data, 'Crawl province thành công');
  }

  @Get('/get-all')
  @ApiAuth({
    type: ProvinceResDto,
    summary: 'Lấy danh sách tỉnh thành',
    statusCode: HttpStatus.OK,
  })
  @ApiQuery({ name: 'keyword', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getAllProvince(@Query() pageOptions: PageOptionsDto): Promise<ApiResponseDto<OffsetPaginatedDto<ProvinceResDto>>> {
    const data = await this.provinceService.getAllProvince(pageOptions);
    return ApiResponseDto.success(data, 'Lấy danh sách tỉnh thành thành công');
  }

  @Get('wards/get-all/:provinceId')
  @ApiAuth({
    type: WardResDto,
    summary: 'Lấy danh sách xã/phường theo tỉnh thành',
    statusCode: HttpStatus.OK,
  })
  @ApiQuery({ name: 'keyword', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getAllWardByProvince(@Param('provinceId') provinceId: string, @Query() pageOptions: PageOptionsDto): Promise<ApiResponseDto<OffsetPaginatedDto<WardResDto>>> {
    const data = await this.provinceService.getAllWardByProvince(provinceId, pageOptions);
    return ApiResponseDto.success(data, 'Lấy danh sách xã/phường theo tỉnh thành thành công');
  }
}