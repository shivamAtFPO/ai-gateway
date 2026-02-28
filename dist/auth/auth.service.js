"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const cache_manager_1 = require("@nestjs/cache-manager");
const prisma_service_1 = require("../prisma/prisma.service");
let AuthService = AuthService_1 = class AuthService {
    prisma;
    cache;
    logger = new common_1.Logger(AuthService_1.name);
    CACHE_PREFIX = 'apikey:';
    CACHE_TTL = 300;
    constructor(prisma, cache) {
        this.prisma = prisma;
        this.cache = cache;
    }
    async validateApiKey(key) {
        const cacheKey = `${this.CACHE_PREFIX}${key}`;
        const cached = await this.cache.get(cacheKey);
        if (cached !== undefined && cached !== null) {
            return cached;
        }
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
    async invalidateCache(key) {
        await this.cache.del(`${this.CACHE_PREFIX}${key}`);
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)(cache_manager_1.CACHE_MANAGER)),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, Object])
], AuthService);
//# sourceMappingURL=auth.service.js.map