import { BadRequestException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from 'src/api/users/entites/user.entity';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { plainToInstance } from 'class-transformer';
import { ConfigService } from '@nestjs/config';
import { AllConfigType } from 'src/config/config.type';
import { LoginReqDto } from './dto/login.req.dto';
import { hashPassword, verifyPassword } from '../../utils/password.util';
import crypto = require('crypto');
import { randomStringGenerator } from '@nestjs/common/utils/random-string-generator.util';
import { Branded } from 'src/common/types/types';
import { SessionEntity } from '../users/entites/session.entity';
import { LoginResDto } from './dto/login.res.dto';
import ms = require('ms');
import { JwtPayloadType } from './types/jwt-payload.type';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { CacheKey } from '../../constants/cache.constant';
import { Cache } from 'cache-manager';
import { createCacheKey } from '../../utils/cache.util';
import { RegisterReqDto } from './dto/register.req.dto';
import { RegisterResDto } from './dto/register.res.dto';
import { JwtRefreshPayloadType } from './types/jwt-refresh-payload.type';
import { RefreshReqDto } from './dto/refresh.req.dto';
import { RefreshResDto } from './dto/refresh.res.dto';
import { StatusEnum } from 'src/enums/enums';

type Token = Branded<
  {
    accessToken: string;
    refreshToken: string;
    tokenExpires: number;
  },
  'token'
>;

@Injectable()
export class AuthService {
  constructor(
    private readonly configService: ConfigService<AllConfigType>,
    private readonly jwtService: JwtService,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(SessionEntity)
    private sessionRepository: Repository<SessionEntity>,
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
  ) {}

  async login(dto: LoginReqDto): Promise<LoginResDto> {
    const { email, password, rememberMe } = dto;
    const user = await this.userRepository.findOne({
      where: { email, status: StatusEnum.ACTIVE },
      select: ['id', 'email', 'fullname', 'phone', 'password', 'roleId'],
    });

    if (!user) throw new BadRequestException("Tài khoản đã bị khóa hoặc email không tồn tại!");

    const isPasswordValid = user && (await verifyPassword(password, user.password));

    if (!isPasswordValid) throw new BadRequestException("Mật khẩu không chính xác!");

    const hash = crypto
      .createHash('sha256')
      .update(randomStringGenerator())
      .digest('hex');

    const session = new SessionEntity({
      hash,
      userId: user.id,
      createdBy: user.id,
      updatedBy: user.id,
    });
    await session.save();

    const token = await this.createToken({
      id: user.id,
      email: user.email,
      fullname: user.fullname,
      phone: user.phone,
      roleId: user.roleId,
      sessionId: session.id,
      hash,
    });

    return plainToInstance(LoginResDto, {
      id: user.id,
      email: user.email,
      fullname: user.fullname,
      phone: user.phone,
      roleId: user.roleId,
      ...token,
    });
  }

  async register(dto: RegisterReqDto): Promise<RegisterResDto> {
    const { email, password, fullname, phone } = dto;
    const isExistUser = await this.userRepository.exists({
      where: { email },
    });
  
    if (isExistUser) throw new BadRequestException("Email đã tồn tại!");
  
    const hashedPassword = await hashPassword(password);
  
    const user = new UserEntity({
      email,
      password: hashedPassword,
      fullname,
      phone,
      // roleId: '00000000-0000-0000-0000-000000000000', // hash tạm thời
      status: StatusEnum.PENDING,
      createdBy: '00000000-0000-0000-0000-000000000000', // hash tạm thời
      updatedBy: '00000000-0000-0000-0000-000000000000', // hash tạm thời
    });
  
    await user.save();
  
    return plainToInstance(RegisterResDto, {
      id: user.id,
      email,
      fullname,
      phone,
      status: user.status,
    });
  }

  async logout(userToken: JwtPayloadType): Promise<void> {
    await this.cacheManager.set<boolean>(
      createCacheKey(CacheKey.SESSION_BLACKLIST, userToken.sessionId),
      true,
      userToken.exp * 1000 - Date.now(),
    );
    await this.sessionRepository.delete(userToken.sessionId);
  }

  async refreshToken(dto: RefreshReqDto): Promise<RefreshResDto> {
    const { sessionId, hash } = this.verifyRefreshToken(dto.refreshToken);
    const session = await this.sessionRepository.findOneBy({ id: sessionId });

    if (!session || session.hash !== hash) {
      throw new BadRequestException("Refresh token không hợp lệ!");
    }

    const user = await this.userRepository.findOneOrFail({
      where: { id: session.userId },
      select: ['id', 'email', 'fullname', 'phone', 'roleId'],
    });

    const newHash = crypto
      .createHash('sha256')
      .update(randomStringGenerator())
      .digest('hex');

    await this.sessionRepository.update(session.id, { hash: newHash });

    return await this.createToken({
      id: user.id,
      email: user.email,
      fullname: user.fullname,
      phone: user.phone,
      roleId: user.roleId,
      sessionId: session.id,
      hash: newHash,
    });
  }

  private async createToken(data: {
    id: string;
    email: string;
    fullname: string;
    phone: string;
    roleId: string;
    sessionId: string;
    hash: string;
  }): Promise<Token> {
    const tokenExpiresIn = this.configService.getOrThrow('auth.expires', {
      infer: true,
    });
    const tokenExpires = Date.now() + ms(tokenExpiresIn);

    const [accessToken, refreshToken] = await Promise.all([
      await this.jwtService.signAsync(
        {
          id: data.id,
          email: data.email,
          fullname: data.fullname,
          phone: data.phone,
          roleId: data.roleId,
          sessionId: data.sessionId,
        },
        {
          secret: this.configService.getOrThrow('auth.secret', { infer: true }),
          expiresIn: tokenExpiresIn,
        },
      ),
      await this.jwtService.signAsync(
        {
          sessionId: data.sessionId,
          hash: data.hash,
        },
        {
          secret: this.configService.getOrThrow('auth.refreshSecret', {
            infer: true,
          }),
          expiresIn: this.configService.getOrThrow('auth.refreshExpires', {
            infer: true,
          }),
        },
      ),
    ]);

    return {
      accessToken,
      refreshToken,
      tokenExpires,
    } as Token;
  }

  async verifyAccessToken(token: string): Promise<JwtPayloadType> {
    let payload: JwtPayloadType;
    try {
      payload = this.jwtService.verify(token, {
        secret: this.configService.getOrThrow('auth.secret', { infer: true }),
      });
    } catch {
      throw new UnauthorizedException();
    }

    // Force logout if the session is in the blacklist
    const isSessionBlacklisted = await this.cacheManager.get<boolean>(
      createCacheKey(CacheKey.SESSION_BLACKLIST, payload.sessionId),
    );

    if (isSessionBlacklisted) {
      throw new UnauthorizedException();
    }

    return payload;
  }

  private verifyRefreshToken(token: string): JwtRefreshPayloadType {
    try {
      return this.jwtService.verify(token, {
        secret: this.configService.getOrThrow('auth.refreshSecret', {
          infer: true,
        }),
      });
    } catch {
      throw new UnauthorizedException();
    }
  }
}
