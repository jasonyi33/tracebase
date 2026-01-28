# Tracebase Production Deployment Guide

This guide covers deploying Tracebase to **tracebase.io** using Railway and Namecheap DNS.

## Domain Structure

| Domain | Service | Purpose |
|--------|---------|---------|
| `app.tracebase.io` | Frontend (React) | Main application |
| `api.tracebase.io` | Backend (FastAPI) | REST API |
| `tracebase.io` | Redirect | Redirects to app.tracebase.io |

---

## Prerequisites

- [ ] Railway account ([railway.app](https://railway.app))
- [ ] Namecheap domain (tracebase.io)
- [ ] Supabase project with credentials
- [ ] GitHub repository connected

---

## Step 1: Railway Project Setup

### 1.1 Create New Project

1. Go to [railway.app/dashboard](https://railway.app/dashboard)
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Authorize and select `tracebase` repository
5. Railway will auto-detect the `railway.json` configuration

### 1.2 Create Two Services

In the Railway project, create **two separate services** from the same GitHub repo:

**Backend Service:**
1. Click **"New Service"** → **"GitHub Repo"** → select `tracebase`
2. Go to **Settings** → set **Root Directory** to `/backend`
3. Railway will auto-detect `backend/Dockerfile`
4. Set **Port** to `8000`

**Frontend Service:**
1. Click **"New Service"** → **"GitHub Repo"** → select `tracebase`
2. Go to **Settings** → set **Root Directory** to `/frontend`
3. Railway will auto-detect `frontend/Dockerfile`
4. Set **Port** to `80`

### 1.3 Set Environment Variables

Go to each service → **Variables** tab and add:

**Backend Service Variables:**
```bash
# Copy from backend/.env.production, replacing placeholders:
DEBUG=False
ENVIRONMENT=production
CORS_ORIGINS=https://app.tracebase.io,https://tracebase.io
SUPABASE_URL=https://yubtlfhoiaveyhfrvsfy.supabase.co
SUPABASE_KEY=<your-supabase-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
SECRET_KEY=d158b585918eed0cab62f239c276b079ba7f5297080349237d5cfd6e31a4f6a2
JWT_SECRET=d158b585918eed0cab62f239c276b079ba7f5297080349237d5cfd6e31a4f6a2
API_KEY_SECRET=58c429dee8820277076b41c82fe21c0538aec9b172ee1836cd0e4b48909fd5cb
USE_MOCK_BLOCKCHAIN=false
MIDNIGHT_NETWORK=testnet-02
MIDNIGHT_RPC_URL=https://rpc.testnet-02.midnight.network
MIDNIGHT_CONTRACT_ADDRESS=020066dafca426d8719107df899c77673c7c7e995ea0e16430abdf352e899b98c6b9
MIDNIGHT_PRIVATE_KEY=<your-production-wallet-key>
RATE_LIMIT_PER_MINUTE=100
```

**Frontend Service Variables:**
```bash
NODE_ENV=production
VITE_API_URL=https://api.tracebase.io/api/v1
VITE_SUPABASE_URL=https://yubtlfhoiaveyhfrvsfy.supabase.co
VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>
VITE_ENVIRONMENT=production
VITE_MOCK_MODE=false
VITE_MOCK_AUTH=false
VITE_CONTRACT_ADDRESS=020066dafca426d8719107df899c77673c7c7e995ea0e16430abdf352e899b98c6b9
VITE_MIDNIGHT_NETWORK=testnet-02
VITE_VERSION=1.0.0
```

### 1.4 Deploy

1. Click **"Deploy"** on each service
2. Wait for builds to complete
3. Note down the Railway-generated URLs (e.g., `backend-xxx.railway.app`)

---

## Step 2: Add Custom Domains in Railway

### 2.1 Backend Domain

1. Go to **backend service** → **Settings** → **Domains**
2. Click **"Add Custom Domain"**
3. Enter: `api.tracebase.io`
4. Copy the **CNAME target** (e.g., `xxx.dns.railway.app`)

### 2.2 Frontend Domain

1. Go to **frontend service** → **Settings** → **Domains**
2. Click **"Add Custom Domain"**
3. Enter: `app.tracebase.io`
4. Copy the **CNAME target** (e.g., `yyy.dns.railway.app`)

---

## Step 3: Namecheap DNS Configuration

### 3.1 Access DNS Settings

1. Log in to [namecheap.com](https://namecheap.com)
2. Go to **Domain List** → **tracebase.io** → **Manage**
3. Click **"Advanced DNS"** tab

### 3.2 Add DNS Records

Delete any existing A/CNAME records for @ and www, then add:

| Type | Host | Value | TTL |
|------|------|-------|-----|
| CNAME | app | `<railway-frontend-target>.dns.railway.app` | 5 min |
| CNAME | api | `<railway-backend-target>.dns.railway.app` | 5 min |
| URL Redirect | @ | `https://app.tracebase.io` | - |
| URL Redirect | www | `https://app.tracebase.io` | - |

**For URL Redirects:**
1. Scroll to **"Redirect Domain"** section
2. Add redirect from `@` to `https://app.tracebase.io` (Permanent 301)
3. Add redirect from `www` to `https://app.tracebase.io` (Permanent 301)

### 3.3 Wait for Propagation

- DNS changes take 5-30 minutes to propagate
- Check propagation: [dnschecker.org](https://dnschecker.org)
- Railway will auto-provision SSL certificates once DNS resolves

---

## Step 4: Verify Deployment

### 4.1 Health Checks

```bash
# Backend health
curl -I https://api.tracebase.io/health

# Frontend health
curl -I https://app.tracebase.io

# SSL verification
curl -I https://app.tracebase.io | grep -i "strict-transport"
```

### 4.2 Functional Tests

- [ ] Frontend loads at https://app.tracebase.io
- [ ] Login page accessible
- [ ] API responds at https://api.tracebase.io/api/v1/health
- [ ] Root domain redirects: https://tracebase.io → https://app.tracebase.io

### 4.3 Security Checks

```bash
# Check security headers
curl -I https://app.tracebase.io

# Expected headers:
# X-Frame-Options: SAMEORIGIN
# X-Content-Type-Options: nosniff
# Strict-Transport-Security: max-age=31536000
```

---

## Step 5: Post-Launch

### 5.1 Increase DNS TTL

After confirming everything works, update DNS TTL from 5 minutes to 1 hour (3600 seconds) in Namecheap.

### 5.2 Set Up Monitoring

1. **Uptime Monitoring**: [uptimerobot.com](https://uptimerobot.com) (free)
   - Monitor: `https://api.tracebase.io/health`
   - Monitor: `https://app.tracebase.io`

2. **Error Tracking**: Configure Sentry DSN in environment variables

### 5.3 Enable Auto-Deploy

In Railway project settings:
- Enable **"Auto-deploy on push to main"**
- This triggers deployment when code is merged to main branch

---

## Rollback Procedure

### Quick Rollback (Railway)

1. Go to service → **Deployments**
2. Find last working deployment
3. Click **"Redeploy"**

### DNS Rollback

If domain issues occur:
1. Go to Namecheap DNS settings
2. Point CNAME records back to previous targets
3. Or use Railway's default URLs temporarily

---

## Troubleshooting

### SSL Certificate Not Working

- Wait 5-10 minutes for Let's Encrypt provisioning
- Verify DNS CNAME is correct
- Check Railway domain settings shows "Certificate issued"

### CORS Errors

- Verify `CORS_ORIGINS` includes `https://app.tracebase.io`
- Check for trailing slashes (should not have any)
- Redeploy backend after changing CORS settings

### API Connection Failed

- Verify `VITE_API_URL` is `https://api.tracebase.io/api/v1`
- Check backend is running (Railway dashboard)
- Verify no firewall blocking

### Frontend Shows Old Version

- Clear browser cache
- Check Railway deployment completed
- Verify `VITE_VERSION` updated

---

## Production Secrets Reference

**Generated Secrets (store securely):**
```
JWT_SECRET: d158b585918eed0cab62f239c276b079ba7f5297080349237d5cfd6e31a4f6a2
API_KEY_SECRET: 58c429dee8820277076b41c82fe21c0538aec9b172ee1836cd0e4b48909fd5cb
```

**Required from Supabase:**
- `SUPABASE_URL`
- `SUPABASE_KEY` (anon key)
- `SUPABASE_SERVICE_ROLE_KEY`

**Required for Blockchain:**
- `MIDNIGHT_PRIVATE_KEY` (production wallet)

---

## Architecture Diagram

```
                    ┌─────────────────────────────────────┐
                    │           Namecheap DNS             │
                    └─────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
            tracebase.io    app.tracebase.io  api.tracebase.io
            (redirect)           │                  │
                    │            │                  │
                    ▼            ▼                  ▼
            ┌───────────────────────────────────────────────┐
            │                  Railway                       │
            │  ┌─────────────┐       ┌─────────────────┐    │
            │  │  Frontend   │       │     Backend     │    │
            │  │   (nginx)   │       │    (FastAPI)    │    │
            │  │  React SPA  │       │   Uvicorn       │    │
            │  └─────────────┘       └────────┬────────┘    │
            └────────────────────────────────┬┼─────────────┘
                                             ││
                         ┌───────────────────┼┘
                         ▼                   ▼
                ┌─────────────────┐  ┌──────────────────┐
                │    Supabase     │  │ Midnight Network │
                │   (PostgreSQL)  │  │   (Blockchain)   │
                └─────────────────┘  └──────────────────┘
```

---

*Last updated: January 2026*
