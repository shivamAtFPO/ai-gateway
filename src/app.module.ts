import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';

import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { AuthModule } from './auth/auth.module';
import { LoggingModule } from './logging/logging.module';
import { GatewayModule } from './gateway/gateway.module';
import { UsageModule } from './usage/usage.module';

import { ApiKeyGuard } from './auth/api-key.guard';
import { LoggingInterceptor } from './logging/logging.interceptor';
import { LoggingMiddleware } from './logging/logging.middleware';

@Module({
  imports: [
    // Config - loads .env file
    ConfigModule.forRoot({ isGlobal: true }),

    // Rate limiting - 100 req/min globally (configurable per-route)
    ThrottlerModule.forRoot([
      {
        name: 'global',
        ttl: 60_000, // 1 minute in ms
        limit: 100,
      },
    ]),

    // Database
    PrismaModule,

    // Cache (Redis)
    RedisModule,

    // Feature modules
    AuthModule,
    LoggingModule,
    GatewayModule,
    UsageModule,
  ],
  providers: [
    // Apply API key guard globally
    { provide: APP_GUARD, useClass: ApiKeyGuard },
    // Apply rate limiting globally
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    // Apply logging interceptor globally
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(LoggingMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
