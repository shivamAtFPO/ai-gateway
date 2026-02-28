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
var BearerStrategy_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BearerStrategy = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const passport_http_bearer_1 = require("passport-http-bearer");
const auth_service_1 = require("./auth.service");
let BearerStrategy = BearerStrategy_1 = class BearerStrategy extends (0, passport_1.PassportStrategy)(passport_http_bearer_1.Strategy, 'bearer') {
    authService;
    logger = new common_1.Logger(BearerStrategy_1.name);
    constructor(authService) {
        super({ passReqToCallback: true });
        this.authService = authService;
    }
    authenticate(req, options) {
        const xApiKey = req.headers['x-api-key'];
        if (xApiKey && !req.headers['authorization']) {
            req.headers['authorization'] = `Bearer ${xApiKey}`;
        }
        super.authenticate(req, options);
    }
    async validate(req, token) {
        const apiKey = await this.authService.validateApiKey(token);
        if (!apiKey) {
            this.logger.warn(`Rejected API key: ${token.slice(0, 8)}…`);
            throw new common_1.UnauthorizedException('Invalid or inactive API key');
        }
        return apiKey;
    }
};
exports.BearerStrategy = BearerStrategy;
exports.BearerStrategy = BearerStrategy = BearerStrategy_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], BearerStrategy);
//# sourceMappingURL=bearer.strategy.js.map