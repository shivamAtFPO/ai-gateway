import { All, Controller, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { GatewayService } from './gateway.service';
import { LoadBalancerService } from './load-balancer.service';
import { Public } from '../auth/public.decorator';

@Controller()
export class GatewayController {
  constructor(
    private readonly gatewayService: GatewayService,
    private readonly loadBalancer: LoadBalancerService,
  ) {}

  /** Health check - public, no auth required */
  @Public()
  @Get('health')
  health() {
    return {
      status: 'ok',
      upstreams: this.loadBalancer.getAll(),
      timestamp: new Date().toISOString(),
    };
  }

  /** Proxy all /ai/* requests to FastAPI backend */
  @All('ai/*path')
  async proxyAi(@Req() req: Request, @Res() res: Response): Promise<void> {
    await this.gatewayService.proxy(req, res);
  }
}
