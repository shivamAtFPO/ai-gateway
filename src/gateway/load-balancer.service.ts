import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LoadBalancerService implements OnModuleInit {
  private readonly logger = new Logger(LoadBalancerService.name);
  private upstreams: string[] = [];
  private currentIndex = 0;

  constructor(private readonly config: ConfigService) {}

  onModuleInit(): void {
    const raw = this.config.get<string>('UPSTREAM_URLS', '');
    this.upstreams = raw
      .split(',')
      .map((u) => u.trim())
      .filter(Boolean);

    if (this.upstreams.length === 0) {
      this.logger.warn('No UPSTREAM_URLS configured! Gateway will not proxy requests.');
    } else {
      this.logger.log(`Registered ${this.upstreams.length} upstream(s): ${this.upstreams.join(', ')}`);
    }
  }

  /** Round-robin next upstream URL */
  next(): string {
    if (this.upstreams.length === 0) {
      throw new Error('No upstream targets available');
    }
    const url = this.upstreams[this.currentIndex % this.upstreams.length];
    this.currentIndex = (this.currentIndex + 1) % this.upstreams.length;
    return url;
  }

  getAll(): string[] {
    return [...this.upstreams];
  }
}
