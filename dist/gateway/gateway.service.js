"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var GatewayService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GatewayService = void 0;
const common_1 = require("@nestjs/common");
const load_balancer_service_1 = require("./load-balancer.service");
const usage_service_1 = require("../usage/usage.service");
const http = __importStar(require("http"));
const https = __importStar(require("https"));
const url_1 = require("url");
let GatewayService = GatewayService_1 = class GatewayService {
    loadBalancer;
    usageService;
    logger = new common_1.Logger(GatewayService_1.name);
    constructor(loadBalancer, usageService) {
        this.loadBalancer = loadBalancer;
        this.usageService = usageService;
    }
    async proxy(req, res) {
        const upstream = this.loadBalancer.next();
        const startTime = Date.now();
        const apiKey = req.user;
        let targetUrl;
        try {
            targetUrl = new url_1.URL(req.url, upstream);
        }
        catch {
            throw new common_1.InternalServerErrorException(`Invalid upstream URL: ${upstream}`);
        }
        this.logger.debug(`Proxying ${req.method} ${req.url} → ${targetUrl.href}`);
        const transport = targetUrl.protocol === 'https:' ? https : http;
        const options = {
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
        await new Promise((resolve, reject) => {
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
                reject(new common_1.InternalServerErrorException(`Upstream error: ${err.message}`));
            });
            if (req.body && Buffer.isBuffer(req.body)) {
                proxyReq.write(req.body);
            }
            else if (req.body) {
                proxyReq.write(JSON.stringify(req.body));
            }
            proxyReq.end();
        });
    }
};
exports.GatewayService = GatewayService;
exports.GatewayService = GatewayService = GatewayService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [load_balancer_service_1.LoadBalancerService,
        usage_service_1.UsageService])
], GatewayService);
//# sourceMappingURL=gateway.service.js.map