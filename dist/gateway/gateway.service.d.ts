import type { Request, Response } from 'express';
import { LoadBalancerService } from './load-balancer.service';
import { UsageService } from '../usage/usage.service';
export declare class GatewayService {
    private readonly loadBalancer;
    private readonly usageService;
    private readonly logger;
    constructor(loadBalancer: LoadBalancerService, usageService: UsageService);
    proxy(req: Request, res: Response): Promise<void>;
}
