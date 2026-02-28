import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class LoadBalancerService implements OnModuleInit {
    private readonly config;
    private readonly logger;
    private upstreams;
    private currentIndex;
    constructor(config: ConfigService);
    onModuleInit(): void;
    next(): string;
    getAll(): string[];
}
