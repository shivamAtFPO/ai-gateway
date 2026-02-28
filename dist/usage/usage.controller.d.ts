import { UsageService } from './usage.service';
import type { Request } from 'express';
export declare class UsageController {
    private readonly usageService;
    constructor(usageService: UsageService);
    getMyUsage(req: Request, from?: string, to?: string): Promise<{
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
    getMyBilling(req: Request): Promise<{
        id: string;
        createdAt: Date;
        apiKeyId: string;
        periodStart: Date;
        periodEnd: Date;
        totalTokens: number;
        totalCost: number;
        currency: string;
    }[]>;
    getUsage(apiKeyId: string, from?: string, to?: string): Promise<{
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
}
