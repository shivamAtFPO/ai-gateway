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
export declare class UsageService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    trackRequest(dto: TrackRequestDto): Promise<void>;
    getUsageByApiKey(apiKeyId: string, from?: Date, to?: Date): Promise<{
        totalRequests: number;
        totalInputTokens: number;
        totalOutputTokens: number;
        avgDurationMs: number;
        requests: {
            path: string;
            id: string;
            createdAt: Date;
            method: string;
            upstream: string;
            statusCode: number;
            durationMs: number;
            requestTokens: number | null;
            responseTokens: number | null;
            model: string | null;
            provider: string | null;
            apiKeyId: string;
        }[];
    }>;
    getBilling(apiKeyId: string): Promise<{
        id: string;
        createdAt: Date;
        apiKeyId: string;
        periodStart: Date;
        periodEnd: Date;
        totalTokens: number;
        totalCost: number;
        currency: string;
    }[]>;
}
