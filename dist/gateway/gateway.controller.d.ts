import type { Request, Response } from 'express';
import { GatewayService } from './gateway.service';
import { LoadBalancerService } from './load-balancer.service';
export declare class GatewayController {
    private readonly gatewayService;
    private readonly loadBalancer;
    constructor(gatewayService: GatewayService, loadBalancer: LoadBalancerService);
    health(): {
        status: string;
        upstreams: string[];
        timestamp: string;
    };
    proxyAi(req: Request, res: Response): Promise<void>;
}
