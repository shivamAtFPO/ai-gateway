# AI Gateway - NestJS

This is an AI Gateway built with NestJS that proxies requests to a FastAPI backend handling AI providers.

## Stack
- **Framework**: NestJS (Node.js)
- **Database**: PostgreSQL via Prisma ORM
- **Cache**: Redis (`@nestjs/cache-manager` + `cache-manager-redis-yet`)
- **Auth**: API Key authentication (custom guard)
- **Rate Limiting**: `@nestjs/throttler` + Redis store
- **Logging**: Custom interceptor + middleware
- **Load Balancing**: Round-robin across multiple FastAPI upstream URLs
- **Usage Tracking**: Prisma models for API keys, requests, and billing

## Project Structure
- `src/auth/` - API key extraction, validation, and guard
- `src/gateway/` - Proxy/load balancer to FastAPI backends
- `src/logging/` - Request/response logging interceptor & middleware
- `src/usage/` - Usage tracking service & controller
- `src/prisma/` - Prisma service
- `src/redis/` - Redis module configuration
- `prisma/schema.prisma` - Database schema

## Environment Variables
See `.env.example` for all required environment variables.

## Development Notes
- Keep all AI provider logic in the FastAPI app
- The NestJS gateway handles cross-cutting concerns only
- All upstream targets are configured via `UPSTREAM_URLS` env var (comma-separated)
