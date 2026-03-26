import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiTags } from '@nestjs/swagger';
import { ApiAuth, ApiPublic } from 'src/decorators/http.decorator';
import { LoginResDto } from './dto/login.res.dto';
import { LoginReqDto } from './dto/login.req.dto';
import { RegisterReqDto } from './dto/register.req.dto';
import { RegisterResDto } from './dto/register.res.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { JwtPayloadType } from './types/jwt-payload.type';
import { RefreshResDto } from './dto/refresh.res.dto';
import { RefreshReqDto } from './dto/refresh.req.dto';
import { ApiResponseDto } from 'src/common/dto/response.dto';

@Controller('auth')
@ApiTags('Authentication')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiPublic({
    type: LoginResDto,
    summary: 'Sign in',
  })
  @Post('login')
  async login(@Body() userLogin: LoginReqDto): Promise<ApiResponseDto<LoginResDto>> {
    const data = await this.authService.login(userLogin);
    return ApiResponseDto.success(data, 'Đăng nhập thành công');
  }

  @ApiPublic({
    type: RegisterResDto,
    summary: 'Sign up',
  })
  @Post('register')
  async register(@Body() dto: RegisterReqDto): Promise<ApiResponseDto<RegisterResDto>> {
    const data = await this.authService.register(dto);
    return ApiResponseDto.success(data, 'Đăng ký thành công');
  }

  @ApiAuth({
    summary: 'Logout',
    errorResponses: [400, 401, 403, 500],
  })
  @Post('logout')
  async logout(@CurrentUser() userToken: JwtPayloadType): Promise<ApiResponseDto<null>> {
    await this.authService.logout(userToken);
    return ApiResponseDto.success(null, 'Đăng xuất thành công');
  }

  @ApiPublic({
    type: RefreshResDto,
    summary: 'Refresh token',
  })
  @Post('refresh')
  async refresh(@Body() dto: RefreshReqDto): Promise<ApiResponseDto<RefreshResDto>> {
    const data = await this.authService.refreshToken(dto);
    return ApiResponseDto.success(data, 'Làm mới token thành công');
  }
}
