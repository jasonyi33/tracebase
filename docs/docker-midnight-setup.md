# Docker Midnight Setup Guide

## Quick Start

```bash
# 1. Set environment variables
export MIDNIGHT_RPC_URL="https://rpc.testnet-02.midnight.network"
export MIDNIGHT_PRIVATE_KEY="0x..."  # Your testnet wallet private key
export MIDNIGHT_CONTRACT_ADDRESS="020066dafca426d8719107df899c77673c7c7e995ea0e16430abdf352e899b98c6b9"
export MIDNIGHT_CHAIN_ID="2400"
export SUPABASE_URL="https://your-project.supabase.co"
export SUPABASE_KEY="your-anon-key"

# 2. Start services
docker-compose -f docker-compose.midnight.yml up -d

# 3. View logs
docker-compose -f docker-compose.midnight.yml logs -f

# 4. Health check
curl http://localhost:8000/health
```

## Services

### midnight-proof-server

| Setting | Value |
|---------|-------|
| Port | 6300 |
| Purpose | Generates zero-knowledge proofs for Compact smart contracts |
| Image | Official Midnight proof server (`ghcr.io/midnightntwrk/proof-server`) |
| Data | Stores proof cache in a Docker volume |

### backend

| Setting | Value |
|---------|-------|
| Port | 8000 |
| Purpose | FastAPI application with Midnight blockchain integration |
| Config | Uses real `MidnightBlockchainService` (`USE_MOCK_BLOCKCHAIN=false`) |

## Architecture

```
┌──────────────────┐     ┌──────────────────────┐     ┌───────────────────┐
│  Frontend (5174)  │────▶│  Backend API (8000)   │────▶│ Midnight Testnet  │
│  React + Vite     │     │  FastAPI + Python     │     │ RPC Endpoint      │
└──────────────────┘     │                      │     └───────────────────┘
                          │  ┌─────────────────┐ │
                          │  │ APScheduler      │ │     ┌───────────────────┐
                          │  │ Batch Anchoring  │ │────▶│ Supabase Database │
                          │  │ (every 15 min)   │ │     │ consent_records   │
                          │  └─────────────────┘ │     └───────────────────┘
                          │                      │
                          │  ┌─────────────────┐ │     ┌───────────────────┐
                          │  │ Midnight Proof   │ │────▶│ Proof Server      │
                          │  │ Blockchain Svc   │ │     │ (port 6300)       │
                          │  └─────────────────┘ │     └───────────────────┘
                          └──────────────────────┘
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `USE_MOCK_BLOCKCHAIN` | No | `true` | Set to `false` for real blockchain |
| `MIDNIGHT_RPC_URL` | Yes (prod) | `https://rpc.ankr.com/midnight_testnet` | Midnight RPC endpoint |
| `MIDNIGHT_PRIVATE_KEY` | Yes (prod) | — | Wallet private key (0x-prefixed) |
| `MIDNIGHT_CONTRACT_ADDRESS` | Yes (prod) | — | Deployed contract address |
| `MIDNIGHT_CHAIN_ID` | Yes (prod) | `0` | Chain ID (2400 for testnet) |
| `MIDNIGHT_NETWORK` | No | `testnet` | Network name |
| `MIDNIGHT_GAS_PRICE` | No | `20000000000` | Gas price in wei |
| `MIDNIGHT_GAS_LIMIT` | No | `100000` | Gas limit per transaction |
| `SUPABASE_URL` | Yes | — | Supabase project URL |
| `SUPABASE_KEY` | Yes | — | Supabase anon/service key |

## Troubleshooting

### Proof server fails to start

```bash
# Check logs
docker logs midnight-proof-server

# Verify contract files are mounted
docker exec midnight-proof-server ls /contracts
```

### Backend can't connect to proof server

```bash
# Check network connectivity
docker exec tracebase-backend ping midnight-proof-server

# Verify proof server is listening
docker exec midnight-proof-server netstat -tlnp | grep 6300
```

### Backend validation errors on startup

```bash
# Common issues:
# 1. MIDNIGHT_PRIVATE_KEY needs 0x prefix
# 2. MIDNIGHT_CHAIN_ID must be > 0 when USE_MOCK_BLOCKCHAIN=false

# Check current config:
docker exec tracebase-backend env | grep MIDNIGHT
```

### Transaction timeout

The default TX timeout is 120 seconds. If testnet is congested:

```bash
# Increase timeout in environment
export MIDNIGHT_TX_TIMEOUT=300
export MIDNIGHT_POLL_INTERVAL=5
```
