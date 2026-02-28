import { Global, Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { redisStore } from 'cache-manager-redis-yet';

@Global()
@Module({
  imports: [
    CacheModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      isGlobal: true,
      useFactory: async (config: ConfigService) => ({
        store: await redisStore({
          socket: {
            host: new URL(config.get<string>('REDIS_URL', 'redis://localhost:6379')).hostname,
            port: parseInt(
              new URL(config.get<string>('REDIS_URL', 'redis://localhost:6379')).port || '6379',
              10,
            ),
          },
        }),
        ttl: config.get<number>('CACHE_TTL', 60) * 1_000, // ms
      }),
    }),
  ],
  exports: [CacheModule],
})
export class RedisModule {}
