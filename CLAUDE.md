# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HOIT Backend is a monorepo-based microservices architecture using NestJS v10, TypeORM, and Turbo Repo. The system consists of six microservices: core-server (main business logic), chat-server, gateway-server, log-server, push-server, and task-server.

## Essential Commands

### Development
```bash
# Install dependencies
pnpm install

# Start all services in development mode (clears ports first)
pnpm dev

# Start specific service in development
cd apps/core-server && pnpm dev
```

### Build & Deploy
```bash
# Build for production
pnpm build:prod

# Build for staging
pnpm build:stg

# Start production
pnpm start:prod

# Start staging
pnpm start:stg
```

### Code Quality
```bash
# Run linting across all packages
pnpm lint

# Format code
pnpm format
```

### Database Operations (from apps/core-server)
```bash
# Create new migration
npm run migration:create

# Generate migration from entity changes
npm run migration:generate

# Run pending migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

### Testing (from specific app directory)
```bash
# Unit tests
npm test

# Test with coverage
npm run test:cov

# E2E tests
npm run test:e2e
```

## Architecture & Key Patterns

### Monorepo Structure
- **apps/** - Individual microservices, each with its own NestJS application
- **packages/common-nestjs** - Shared utilities, decorators, and common logic used across services
- **packages/eslint-config** - Shared ESLint configuration
- **packages/tsconfig** - Shared TypeScript configuration

### Service Communication
- Services communicate via @nestjs/microservices
- Redis is used for caching and session management
- Bull queues handle asynchronous job processing
- Event-driven architecture with @nestjs/event-emitter

### Database Architecture
- TypeORM with MySQL as primary database
- Entity files define database schema
- Transactional decorators from typeorm-transactional for transaction management
- Migrations track schema changes

### Module Structure Pattern
Each domain module typically contains:
- **controllers/** - HTTP endpoints
- **services/** - Business logic
- **entities/** - Database models
- **dto/** - Request/response objects with validation
- **repositories/** - Data access layer
- **guards/** - Authentication/authorization
- **decorators/** - Custom decorators

### Authentication & Security
- JWT-based authentication using passport-jwt
- Guards protect routes requiring authentication
- Environment-specific configurations in .env files

### Key Services

**core-server (Port 8000)** - Main business logic hub containing:
- User authentication and management
- Profile and portfolio management
- Engineer management
- Project and stack management
- Chat integration
- System administration

**gateway-server** - API gateway for routing and load balancing

**chat-server** - Real-time chat functionality

**push-server** - Push notification handling

**log-server** - Centralized logging

**task-server** - Background job processing and scheduling

### Environment Configuration
- Development: `.env.development`
- Staging: `.env.staging`
- Production: `.env.production`
- PM2 configurations in `ecosystem.*.config.js` files

### Development Workflow
1. Docker containers must be running: `docker-compose up -d`
2. Create required databases: push, log, task
3. Install dependencies: `pnpm install`
4. Start development: `pnpm dev`

### Common Pitfalls to Avoid
- Always use `pnpm` instead of npm/yarn
- Ensure Docker is running before starting services
- Create required databases manually after Docker starts
- Use cross-env for environment variables
- Ports 8000, 8180, 8280, 8380, 8480, 8580, 8680 must be available

### Import Paths
- Use absolute imports with TypeScript path aliases
- Common utilities import from 'common-nestjs' workspace package
- Each app has its own tsconfig with proper path mappings