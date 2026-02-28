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
var LoadBalancerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoadBalancerService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let LoadBalancerService = LoadBalancerService_1 = class LoadBalancerService {
    config;
    logger = new common_1.Logger(LoadBalancerService_1.name);
    upstreams = [];
    currentIndex = 0;
    constructor(config) {
        this.config = config;
    }
    onModuleInit() {
        const raw = this.config.get('UPSTREAM_URLS', '');
        this.upstreams = raw
            .split(',')
            .map((u) => u.trim())
            .filter(Boolean);
        if (this.upstreams.length === 0) {
            this.logger.warn('No UPSTREAM_URLS configured! Gateway will not proxy requests.');
        }
        else {
            this.logger.log(`Registered ${this.upstreams.length} upstream(s): ${this.upstreams.join(', ')}`);
        }
    }
    next() {
        if (this.upstreams.length === 0) {
            throw new Error('No upstream targets available');
        }
        const url = this.upstreams[this.currentIndex % this.upstreams.length];
        this.currentIndex = (this.currentIndex + 1) % this.upstreams.length;
        return url;
    }
    getAll() {
        return [...this.upstreams];
    }
};
exports.LoadBalancerService = LoadBalancerService;
exports.LoadBalancerService = LoadBalancerService = LoadBalancerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], LoadBalancerService);
//# sourceMappingURL=load-balancer.service.js.map