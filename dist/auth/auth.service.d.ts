import type { Cache } from 'cache-manager';
import { PrismaService } from '../prisma/prisma.service';
import type { ApiKey } from '@prisma/client';
export declare class AuthService {
    private readonly prisma;
    private readonly cache;
    private readonly logger;
    private readonly CACHE_PREFIX;
    private readonly CACHE_TTL;
    constructor(prisma: PrismaService, cache: Cache);
    validateApiKey(key: string): Promise<ApiKey | null>;
    invalidateCache(key: string): Promise<void>;
}
