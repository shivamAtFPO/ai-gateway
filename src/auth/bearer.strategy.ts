import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-http-bearer';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import type { ApiKey } from '@prisma/client';

@Injectable()
export class BearerStrategy extends PassportStrategy(Strategy, 'bearer') {
  private readonly logger = new Logger(BearerStrategy.name);

  constructor(private readonly authService: AuthService) {
    // passReqToCallback so we can also read x-api-key header
    super({ passReqToCallback: true });
  }

  /**
   * passport-http-bearer calls authenticate() first, which extracts the token
   * from `Authorization: Bearer <token>`. We override it here to also support
   * the `x-api-key` header by normalising it into an Authorization header
   * before the parent strategy processes the request.
   */
  override authenticate(req: Request, options?: object): void {
    const xApiKey = req.headers['x-api-key'] as string | undefined;
    if (xApiKey && !req.headers['authorization']) {
      req.headers['authorization'] = `Bearer ${xApiKey}`;
    }
    super.authenticate(req, options);
  }

  async validate(req: Request, token: string): Promise<ApiKey> {
    const apiKey = await this.authService.validateApiKey(token);

    if (!apiKey) {
      this.logger.warn(`Rejected API key: ${token.slice(0, 8)}…`);
      throw new UnauthorizedException('Invalid or inactive API key');
    }

    // Returned value is set as req.user by passport
    return apiKey;
  }
}
