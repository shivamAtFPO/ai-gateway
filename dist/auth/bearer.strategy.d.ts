import { Strategy } from 'passport-http-bearer';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import type { ApiKey } from '@prisma/client';
declare const BearerStrategy_base: new (...args: [options: import("passport-http-bearer").IStrategyOptions] | []) => Strategy<import("passport-http-bearer").VerifyFunctions> & {
    validate(...args: any[]): unknown;
};
export declare class BearerStrategy extends BearerStrategy_base {
    private readonly authService;
    private readonly logger;
    constructor(authService: AuthService);
    authenticate(req: Request, options?: object): void;
    validate(req: Request, token: string): Promise<ApiKey>;
}
export {};
