import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { JwtPayloadType, UserInfo } from '../api/auth/types/jwt-payload.type';

export const CurrentUser = createParamDecorator(
  (data: keyof UserInfo, ctx: ExecutionContext): JwtPayloadType | UserInfo[keyof UserInfo] => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const user = request['user'] as JwtPayloadType; // request['user'] is set in the AuthGuard

    return data ? user?.[data] : user;
  },
);
