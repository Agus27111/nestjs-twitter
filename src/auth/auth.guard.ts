import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { AuthenticatedRequest } from '../core/request/authenticated_request';
import { Reflector } from '@nestjs/core';
import { SKIP_AUTH_GUARD } from '../core/decorators/skip_auth';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private reflector: Reflector,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const skipAuth = this.reflector.getAllAndOverride<boolean>(
      SKIP_AUTH_GUARD,
      [context.getHandler(), context.getClass()],
    );
    if (skipAuth) {
      return true;
    }

    //ambil token dari header authorization
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const [kind, token] = request.headers.authorization?.split(' ') ?? ['', ''];
    if (kind.toLowerCase() !== 'bearer') {
      throw new UnauthorizedException('Unexpected token kind');
    }
    if (!token) {
      throw new UnauthorizedException('Missing token');
    }

    let payload: { id: any; username: any };
    try {
      payload = await this.authService.verifyToken(token);
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    if (!payload?.id || !payload?.username) {
      throw new UnauthorizedException('Invalid token payload');
    }

    request.user = {
      id: payload.id,
      username: payload.username,
    };

    return true;
  }
}
