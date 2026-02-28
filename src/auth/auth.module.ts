import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { ApiKeyGuard } from './api-key.guard';
import { BearerStrategy } from './bearer.strategy';

@Module({
  imports: [PassportModule.register({ defaultStrategy: 'bearer' })],
  providers: [AuthService, BearerStrategy, ApiKeyGuard],
  exports: [AuthService, ApiKeyGuard, PassportModule],
})
export class AuthModule {}
