import { Injectable, Logger, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { PrismaService } from '../prisma/prisma.service';
import type { ApiKey } from '@prisma/client';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly CACHE_PREFIX = 'apikey:';
  private readonly CACHE_TTL = 300; // 5 minutes

  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  async validateApiKey(key: string): Promise<ApiKey | null> {
    const cacheKey = `${this.CACHE_PREFIX}${key}`;

    // Try cache first
    const cached = await this.cache.get<ApiKey>(cacheKey);
    if (cached !== undefined && cached !== null) {
      return cached;
    }

    // Fall back to DB
    const record = await this.prisma.apiKey.findUnique({
      where: { key },
    });

    if (!record || !record.isActive) {
      return null;
    }

    if (record.expiresAt && record.expiresAt < new Date()) {
      return null;
    }

    await this.cache.set(cacheKey, record, this.CACHE_TTL * 1000);
    return record;
  }

  async invalidateCache(key: string): Promise<void> {
    await this.cache.del(`${this.CACHE_PREFIX}${key}`);
  }
}
