import { AuthService } from '../api/auth/auth.service';
import { IS_AUTH_OPTIONAL, IS_PUBLIC } from '../constants/app.constant';
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { PermissionService } from 'src/api/permissions/permission.service';
import { PERMISSION_KEY, PermissionMetadata } from 'src/decorators/permission.decorator';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private authService: AuthService,
    private permissionService: PermissionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    const isAuthOptional = this.reflector.getAllAndOverride<boolean>(
      IS_AUTH_OPTIONAL,
      [context.getHandler(), context.getClass()],
    );

    const request = context.switchToHttp().getRequest();
    const accessToken = this.extractTokenFromHeader(request);

    if (isAuthOptional && !accessToken) {
      return true;
    }
    if (!accessToken) {
      throw new UnauthorizedException();
    }

    request['user'] = await this.authService.verifyAccessToken(accessToken);

    // Check permission
    await this.checkPermission(context, request);

    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }

  private async checkPermission(context: ExecutionContext, request: Request): Promise<void> {
    const permissionMetadata = this.reflector.get<PermissionMetadata>(
      PERMISSION_KEY,
      context.getHandler(),
    );

    if (!permissionMetadata) {
      return;
    }

    const user = request['user'];
    const roleId = user.roleId;

    if (!roleId) {
      throw new ForbiddenException('Không tìm thấy id của role');
    }

    const { module, action } = permissionMetadata;

    const hasPermission = await this.permissionService.hasPermission(
      roleId,
      `${module}.${action}`
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        `Bạn không có quyền thực hiện hành động ${action} trên module ${module}`
      );
    }
  }
}
