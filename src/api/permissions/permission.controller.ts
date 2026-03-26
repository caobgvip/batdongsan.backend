import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import {
  ApiTags,
} from '@nestjs/swagger';
import { PermissionService } from './permission.service';
import { ApiAuth } from 'src/decorators/http.decorator';
import { PermissionReqDto, RolePermissionDto } from './dto/permission.req.dto';
import { JwtPayloadType } from '../auth/types/jwt-payload.type';
import { ApiResponseDto } from 'src/common/dto/response.dto';
import { PermissionResDto } from './dto/permission.res.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { CanCreate } from 'src/decorators/permission.decorator';

@Controller('permission')
@ApiTags('Permission')
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Post('/create')
  @ApiAuth({
    summary: 'Tạo quyền mới',
    statusCode: HttpStatus.CREATED,
  })
  @CanCreate('permission')
  async createPermission(@Body() dto: PermissionReqDto, @CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<PermissionResDto>> {
    const data = await this.permissionService.createPermission(dto, user.id);
    return ApiResponseDto.success(data, 'Tạo quyền thành công');
  }

  @Post('/assign')
  @ApiAuth({
    summary: 'Gán quyền cho vai trò hệ thống',
    statusCode: HttpStatus.OK,
  })
  async assignPermissionToRole(@Body() dto: RolePermissionDto, @CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<boolean>> {
    const data = await this.permissionService.assignPermissionToRole(dto, user.id);
    return ApiResponseDto.success(data, 'Gán quyền thành công');
  }

  @Get('/me')
  @ApiAuth({
    summary: 'Lấy quyền của người dùng hiện tại',
    statusCode: HttpStatus.OK,
  })
  async getRolePermissionsByUser(@CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<PermissionResDto[]>> {
    const data = await this.permissionService.getRolePermissionsByRole(user.roleId);
    return ApiResponseDto.success(data, 'Lấy quyền của vai trò hệ thống thành công');
  }
} 