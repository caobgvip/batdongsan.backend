import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { RoleService } from './role.service';
import { RoleResDto } from './dto/role.res.dto';
import { ApiAuth } from 'src/decorators/http.decorator';
import { RoleReqDto } from './dto/role.req.dto';
import { ApiResponseDto } from 'src/common/dto/response.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { JwtPayloadType } from '../auth/types/jwt-payload.type';
import { CanCreate, CanDelete, CanList, CanUpdate } from 'src/decorators/permission.decorator';

@Controller('role')
@ApiTags('Role')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Get('/get-all')
  @ApiAuth({
    type: RoleResDto,
    summary: 'Lấy tất cả các role',
    statusCode: HttpStatus.OK,
  })
  @CanList('role')
  async getAllRoles(): Promise<ApiResponseDto<RoleResDto[]>> {
    const data = await this.roleService.getAllRoles();
    return ApiResponseDto.success(data, 'Lấy tất cả role thành công');
  }

  @Post('/create')
  @ApiAuth({
    type: RoleResDto,
    summary: 'Tạo role',
    statusCode: HttpStatus.CREATED,
  })
  @CanCreate('role')
  async createRole(@Body() dto: RoleReqDto, @CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<RoleResDto>> {
    const data = await this.roleService.createRole(dto, user.id);
    return ApiResponseDto.success(data, 'Tạo role thành công');
  }

  @Put('/update')
  @ApiAuth({
    type: RoleResDto,
    summary: 'Cập nhật role',
    statusCode: HttpStatus.OK,
  })
  @CanUpdate('role')
  async updateRole(@Body() dto: RoleReqDto, @CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<RoleResDto>> {
    const data = await this.roleService.updateRole(dto, user.id);
    return ApiResponseDto.success(data, 'Cập nhật role thành công');
  }

  @Delete('/remove/:id')
  @ApiAuth({
    summary: 'Xóa role',
    statusCode: HttpStatus.OK,
  })
  @CanDelete('role')
  async removeRole(@Param('id') id: string): Promise<ApiResponseDto<void>> {
    await this.roleService.removeRole(id);
    return ApiResponseDto.success(undefined, 'Xóa role thành công');
  }
}