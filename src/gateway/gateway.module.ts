import { Module } from '@nestjs/common';
import { GatewayController } from './gateway.controller';
import { GatewayService } from './gateway.service';
import { LoadBalancerService } from './load-balancer.service';
import { UsageModule } from '../usage/usage.module';

@Module({
  imports: [UsageModule],
  controllers: [GatewayController],
  providers: [GatewayService, LoadBalancerService],
})
export class GatewayModule {}
