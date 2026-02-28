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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GatewayController = void 0;
const common_1 = require("@nestjs/common");
const gateway_service_1 = require("./gateway.service");
const load_balancer_service_1 = require("./load-balancer.service");
const public_decorator_1 = require("../auth/public.decorator");
let GatewayController = class GatewayController {
    gatewayService;
    loadBalancer;
    constructor(gatewayService, loadBalancer) {
        this.gatewayService = gatewayService;
        this.loadBalancer = loadBalancer;
    }
    health() {
        return {
            status: 'ok',
            upstreams: this.loadBalancer.getAll(),
            timestamp: new Date().toISOString(),
        };
    }
    async proxyAi(req, res) {
        await this.gatewayService.proxy(req, res);
    }
};
exports.GatewayController = GatewayController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], GatewayController.prototype, "health", null);
__decorate([
    (0, common_1.All)('ai/*path'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "proxyAi", null);
exports.GatewayController = GatewayController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [gateway_service_1.GatewayService,
        load_balancer_service_1.LoadBalancerService])
], GatewayController);
//# sourceMappingURL=gateway.controller.js.map