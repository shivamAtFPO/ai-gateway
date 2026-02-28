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
var UsageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsageService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let UsageService = UsageService_1 = class UsageService {
    prisma;
    logger = new common_1.Logger(UsageService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async trackRequest(dto) {
        try {
            await this.prisma.request.create({ data: dto });
        }
        catch (err) {
            this.logger.error('Failed to track request', err);
        }
    }
    async getUsageByApiKey(apiKeyId, from, to) {
        const where = { apiKeyId };
        if (from || to) {
            where.createdAt = {};
            if (from)
                where.createdAt.gte = from;
            if (to)
                where.createdAt.lte = to;
        }
        const [requests, aggregates] = await Promise.all([
            this.prisma.request.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                take: 100,
            }),
            this.prisma.request.aggregate({
                where,
                _count: { id: true },
                _sum: { requestTokens: true, responseTokens: true },
                _avg: { durationMs: true },
            }),
        ]);
        return {
            totalRequests: aggregates._count.id,
            totalInputTokens: aggregates._sum.requestTokens ?? 0,
            totalOutputTokens: aggregates._sum.responseTokens ?? 0,
            avgDurationMs: Math.round(aggregates._avg.durationMs ?? 0),
            requests,
        };
    }
    async getBilling(apiKeyId) {
        return this.prisma.billing.findMany({
            where: { apiKeyId },
            orderBy: { periodStart: 'desc' },
        });
    }
};
exports.UsageService = UsageService;
exports.UsageService = UsageService = UsageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsageService);
//# sourceMappingURL=usage.service.js.map