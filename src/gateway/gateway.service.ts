import {
  Injectable,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { LoadBalancerService } from './load-balancer.service';
import { UsageService } from '../usage/usage.service';
import * as http from 'http';
import * as https from 'https';
import { URL } from 'url';

@Injectable()
export class GatewayService {
  private readonly logger = new Logger(GatewayService.name);

  constructor(
    private readonly loadBalancer: LoadBalancerService,
    private readonly usageService: UsageService,
  ) {}

  async proxy(req: Request, res: Response): Promise<void> {
    const upstream = this.loadBalancer.next();
    const startTime = Date.now();
    const apiKey = (req as any).user;

    let targetUrl: URL;
    try {
      targetUrl = new URL(req.url, upstream);
    } catch {
      throw new InternalServerErrorException(`Invalid upstream URL: ${upstream}`);
    }

    this.logger.debug(`Proxying ${req.method} ${req.url} → ${targetUrl.href}`);

    const transport = targetUrl.protocol === 'https:' ? https : http;
    const options: http.RequestOptions = {
      hostname: targetUrl.hostname,
      port: targetUrl.port || (targetUrl.protocol === 'https:' ? 443 : 80),
      path: targetUrl.pathname + targetUrl.search,
      method: req.method,
      headers: {
        ...req.headers,
        host: targetUrl.host,
        'x-forwarded-for': req.ip,
        'x-forwarded-host': req.hostname,
        'x-gateway': 'nestjs-ai-gateway',
      },
    };

    await new Promise<void>((resolve, reject) => {
      const proxyReq = transport.request(options, (proxyRes) => {
        const statusCode = proxyRes.statusCode ?? 502;
        const durationMs = Date.now() - startTime;

        res.writeHead(statusCode, proxyRes.headers);
        proxyRes.pipe(res, { end: true });

        proxyRes.on('end', () => {
          if (apiKey) {
            void this.usageService.trackRequest({
              apiKeyId: apiKey.id,
              method: req.method,
              path: req.path,
              upstream,
              statusCode,
              durationMs,
            });
          }
          resolve();
        });
      });

      proxyReq.on('error', (err) => {
        this.logger.error(`Proxy error to ${upstream}: ${err.message}`);
        reject(new InternalServerErrorException(`Upstream error: ${err.message}`));
      });

      if (req.body && Buffer.isBuffer(req.body)) {
        proxyReq.write(req.body);
      } else if (req.body) {
        proxyReq.write(JSON.stringify(req.body));
      }

      proxyReq.end();
    });
  }
}
