import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface TrackRequestDto {
  apiKeyId: string;
  method: string;
  path: string;
  upstream: string;
  statusCode: number;
  durationMs: number;
  requestTokens?: number;
  responseTokens?: number;
  model?: string;
  provider?: string;
}

@Injectable()
export class UsageService {
  private readonly logger = new Logger(UsageService.name);

  constructor(private readonly prisma: PrismaService) {}

  async trackRequest(dto: TrackRequestDto): Promise<void> {
    try {
      await this.prisma.request.create({ data: dto });
    } catch (err) {
      this.logger.error('Failed to track request', err);
    }
  }

  async getUsageByApiKey(apiKeyId: string, from?: Date, to?: Date) {
    const where: any = { apiKeyId };
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = from;
      if (to) where.createdAt.lte = to;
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

  async getBilling(apiKeyId: string) {
    return this.prisma.billing.findMany({
      where: { apiKeyId },
      orderBy: { periodStart: 'desc' },
    });
  }
}
