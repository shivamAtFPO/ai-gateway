import { Controller, Get, Param, Query, Req } from '@nestjs/common';
import { UsageService } from './usage.service';
import type { Request } from 'express';

@Controller('usage')
export class UsageController {
  constructor(private readonly usageService: UsageService) {}

  @Get('me')
  async getMyUsage(
    @Req() req: Request,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    const apiKey = (req as any).user;
    return this.usageService.getUsageByApiKey(
      apiKey.id,
      from ? new Date(from) : undefined,
      to ? new Date(to) : undefined,
    );
  }

  @Get('me/billing')
  async getMyBilling(@Req() req: Request) {
    const apiKey = (req as any).user;
    return this.usageService.getBilling(apiKey.id);
  }

  @Get(':apiKeyId')
  async getUsage(
    @Param('apiKeyId') apiKeyId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.usageService.getUsageByApiKey(
      apiKeyId,
      from ? new Date(from) : undefined,
      to ? new Date(to) : undefined,
    );
  }
}
