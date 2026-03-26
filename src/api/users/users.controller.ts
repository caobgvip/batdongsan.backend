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
} from '@nestjs/common';
import {
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { ApiAuth } from 'src/decorators/http.decorator';
import { ApiResponseDto } from 'src/common/dto/response.dto';
import { UserResDto } from './dto/user.res.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { JwtPayloadType } from '../auth/types/jwt-payload.type';
import { UserReqDto } from './dto/user.req.dto';
import { CanCreate, CanDelete, CanList, CanRead, CanUpdate } from 'src/decorators/permission.decorator';

@Controller('users')
@ApiTags('User')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('/get-all')
  @ApiAuth({
    summary: 'Lấy tất cả người dùng',
    statusCode: HttpStatus.OK,
  })
  @CanList('user')
  @ApiQuery({ name: 'keyword', required: false })
  async getAllUsers(@Query('keyword') keyword?: string): Promise<ApiResponseDto<UserResDto[]>> {
    const data = await this.usersService.getAllUsers(keyword);
    return ApiResponseDto.success(data, 'Lấy tất cả người dùng thành công');
  }

  @Get(':id')
  @ApiAuth({
    summary: 'Lấy thông tin người dùng theo id',
    statusCode: HttpStatus.OK,
  })
  async getUserById(@Param('id') id: string): Promise<ApiResponseDto<UserResDto>> {
    const data = await this.usersService.getUserById(id);
    return ApiResponseDto.success(data, 'Lấy thông tin người dùng thành công');
  }

  @Post('/create')
  @ApiAuth({
    summary: 'Tạo người dùng mới',
    statusCode: HttpStatus.OK,
  })
  @CanCreate('user')
  async createUser(@Body() dto: UserReqDto, @CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<UserResDto>> {
    const data = await this.usersService.createUser(dto, user.id);
    return ApiResponseDto.success(data, 'Tạo người dùng thành công');
  }

  @Put('/update')
  @ApiAuth({
    summary: 'Cập nhật người dùng',
    statusCode: HttpStatus.OK,
  })
  @CanUpdate('user')
  async updateUser(@Body() dto: UserReqDto, @CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<UserResDto>> {
    const data = await this.usersService.updateUser(dto, user.id);
    return ApiResponseDto.success(data, 'Cập nhật người dùng thành công');
  }

  @Delete('/remove/:id')
  @ApiAuth({
    summary: 'Xóa người dùng',
    statusCode: HttpStatus.OK,
  })
  @CanDelete('user')
  async removeUser(@Param('id') id: string, @CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<void>> {
    await this.usersService.removeUser(id, user.id);
    return ApiResponseDto.success(undefined, 'Xóa người dùng thành công');
  }
}