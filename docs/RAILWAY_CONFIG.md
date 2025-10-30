# Railway Production Environment Configuration

This document outlines all the environment variables needed for production deployment on Railway.

## Required Environment Variables

| Variable               | Description                         | Example Value                                     |
| ---------------------- | ----------------------------------- | ------------------------------------------------- |
| `DATABASE_URL`         | Postgres connection string          | `postgresql://user:password@hostname:port/dbname` |
| `REDIS_URL`            | Redis connection string             | `redis://hostname:port`                           |
| `SECRET_KEY`           | Secret key for JWT tokens           | `long-random-string-at-least-32-chars`            |
| `CORS_ORIGIN`          | Frontend URL for CORS               | `https://app.tracebase.io`                        |
| `MIDNIGHT_NETWORK`     | Midnight blockchain network         | `testnet` or `mainnet`                            |
| `MIDNIGHT_RPC_URL`     | Midnight blockchain RPC URL         | `https://testnet-rpc.midnight.io`                 |
| `DEPLOYER_PRIVATE_KEY` | Private key for contract deployment | `0x...`                                           |
| `IPFS_GATEWAY`         | IPFS gateway URL                    | `https://ipfs.infura.io`                          |
| `IPFS_PROJECT_ID`      | IPFS project ID                     | `your-project-id`                                 |
| `IPFS_PROJECT_SECRET`  | IPFS project secret                 | `your-project-secret`                             |
| `SENTRY_DSN`           | Sentry error tracking URL           | `https://...@sentry.io/...`                       |
| `LOG_LEVEL`            | Logging level                       | `INFO` for prod, `DEBUG` for staging              |

## Service-Specific Variables

### Backend Service

| Variable  | Description              | Example Value                            |
| --------- | ------------------------ | ---------------------------------------- |
| `PORT`    | Port for backend service | `8000` (Railway sets this automatically) |
| `API_URL` | Public API URL           | `https://api.tracebase.io`               |

### Frontend Service

| Variable       | Description     | Example Value              |
| -------------- | --------------- | -------------------------- |
| `VITE_API_URL` | Backend API URL | `https://api.tracebase.io` |
| `VITE_WS_URL`  | WebSocket URL   | `wss://api.tracebase.io`   |

## Environment Setup Script

To automatically set all required environment variables:

```bash
#!/bin/bash
# Configure Railway environment variables

# Login to Railway CLI
railway login

# Select project
railway project

# Set required variables
railway vars set \
  DATABASE_URL="postgresql://user:password@hostname:port/dbname" \
  REDIS_URL="redis://hostname:port" \
  SECRET_KEY="your-secret-key" \
  CORS_ORIGIN="https://app.tracebase.io" \
  MIDNIGHT_NETWORK="testnet" \
  MIDNIGHT_RPC_URL="https://testnet-rpc.midnight.io" \
  DEPLOYER_PRIVATE_KEY="0x..." \
  IPFS_GATEWAY="https://ipfs.infura.io" \
  IPFS_PROJECT_ID="your-project-id" \
  IPFS_PROJECT_SECRET="your-project-secret" \
  SENTRY_DSN="https://...@sentry.io/..." \
  LOG_LEVEL="INFO" \
  API_URL="https://api.tracebase.io" \
  VITE_API_URL="https://api.tracebase.io" \
  VITE_WS_URL="wss://api.tracebase.io"
```
