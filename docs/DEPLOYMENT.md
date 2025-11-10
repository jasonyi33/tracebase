# Railway Deployment Guide

this document provides step-by-step instructions for deploying the tracebase application to railway.

## prerequisites

- github account with access to the tracebase repository
- railway account (https://railway.app)
- supabase account with database configured
- cloudflare account (for sdk cdn)

## step 1: setup supabase database

before deploying to railway, you must set up your supabase database.

### quick setup (automated)

```bash
# install requirements
pip install psycopg2-binary python-dotenv

# run setup script with your supabase connection string
python backend/scripts/setup_supabase.py --execute \
  --url "postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"

# verify setup
python backend/scripts/verify_supabase.py --url $DATABASE_URL
```

### manual setup via supabase dashboard

1. go to: https://supabase.com/dashboard/project/YOUR_PROJECT_ID
2. click "sql editor" → "new query"
3. copy contents of `backend/db/schema.sql`
4. paste and click "run"
5. verify in "table editor" that all tables were created

### get your credentials

1. **api credentials**:

   - go to: project settings → api
   - copy: project url, anon key, service role key

2. **database url**:
   - go to: project settings → database
   - under "connection pooling", copy uri
   - format: `postgresql://postgres.[REF]:[PASS]@aws-0-region.pooler.supabase.com:5432/postgres`

see `backend/db/README.md` for detailed setup instructions.

## step 2: create railway account

1. go to https://railway.app
2. sign up with github
3. complete the onboarding process

## step 3: create a new railway project

1. click on "new project"
2. select "deploy from github repo"
3. choose the tracebase repository
4. name your project (e.g., "tracebase production")

## step 4: connect to github repository

1. if not already connected, railway will prompt you to connect to github
2. select the organization that owns the tracebase repository
3. grant railway access to the repository

## step 5: configure environment variables

in your railway project, go to "variables" and add all required environment variables:

```bash
# supabase database configuration
DATABASE_URL=postgresql://postgres.[REF]:[PASS]@aws-0-region.pooler.supabase.com:5432/postgres
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_anon_key
SUPABASE_SERVICE_KEY=your_service_role_key
DATABASE_URL=postgresql://postgres:password@postgres:5432/railway

# Security
SECRET_KEY=your-secret-key-at-least-32-characters
CORS_ORIGIN=https://app.tracebase.io

# Blockchain
MIDNIGHT_NETWORK=testnet
MIDNIGHT_RPC_URL=https://testnet-rpc.midnight.io
DEPLOYER_PRIVATE_KEY=your-private-key

# IPFS
IPFS_GATEWAY=https://ipfs.infura.io
IPFS_PROJECT_ID=your-project-id
IPFS_PROJECT_SECRET=your-project-secret

# Monitoring
SENTRY_DSN=https://...@sentry.io/...
LOG_LEVEL=INFO

# Frontend
VITE_API_URL=https://api.tracebase.io
VITE_WS_URL=wss://api.tracebase.io
```

## Step 7: Configure Backend Service

1. In your Railway project, click "New Service"
2. Select "GitHub Repo"
3. Choose the Tracebase repository
4. Enter the following settings:

   - **Root Directory**: backend
   - **Build Command**: pip install -r requirements.txt
   - **Start Command**: uvicorn app.main:app --host 0.0.0.0 --port $PORT

5. Click "Deploy"

## Step 8: Configure Frontend Service

1. In your Railway project, click "New Service"
2. Select "GitHub Repo"
3. Choose the Tracebase repository
4. Enter the following settings:
   - **Root Directory**: frontend
   - **Build Command**: npm install && npm run build
   - **Start Command**: npm run serve
   - **Watch Paths**: Ignore backend/ and sdk/
5. Click "Deploy"

## Step 9: Set Up Custom Domains

### For Backend API:

1. Go to the backend service
2. Click on "Settings" > "Custom Domain"
3. Enter your domain (e.g., api.tracebase.io)
4. Follow the DNS configuration instructions
5. Wait for SSL certificate provisioning

### For Frontend:

1. Go to the frontend service
2. Click on "Settings" > "Custom Domain"
3. Enter your domain (e.g., app.tracebase.io)
4. Follow the DNS configuration instructions
5. Wait for SSL certificate provisioning

## Step 10: Run Database Migrations

1. From your local machine, ensure the Railway CLI is installed:

   ```bash
   npm install -g @railway/cli
   ```

2. Log in to Railway:

   ```bash
   railway login
   ```

3. Link to your project:

   ```bash
   railway link
   ```

4. Run migrations:
   ```bash
   railway run alembic upgrade head
   ```

## Step 11: Seed Production Database

1. Make sure you have the `seed_production.py` script ready
2. Run the script through Railway CLI:
   ```bash
   railway run python backend/scripts/seed_production.py
   ```

## Step 12: Deploy SDK to CDN

### Using Cloudflare R2:

1. Build the SDK:

   ```bash
   cd sdk
   npm run build
   ```

2. Upload the built files to Cloudflare R2 using Wrangler:
   ```bash
   wrangler r2 object put tracebase-sdk-cdn/v1/tracebase.min.js --file dist/tracebase.min.js
   ```

### Using Cloudflare Pages:

1. Set up a new Cloudflare Pages project
2. Connect to your GitHub repository
3. Configure the build settings:

   - **Build command**: cd sdk && npm install && npm run build
   - **Build output directory**: sdk/dist
   - **Root directory**: /

4. Deploy and configure your custom domain (cdn.tracebase.io)

## Step 13: Configure CI/CD

1. Make sure you have the `.github/workflows/ci.yml` file in your repository
2. Add the Railway token to your GitHub repository secrets:
   - Go to your repository on GitHub
   - Navigate to Settings > Secrets
   - Add a new repository secret named `RAILWAY_TOKEN`
   - Get the token from Railway: `railway login`

## Step 14: Verify Deployment

1. Test the backend API: https://api.tracebase.io/health
2. Test the frontend application: https://app.tracebase.io
3. Test the SDK CDN: https://cdn.tracebase.io/v1/tracebase.min.js
4. Create a test account and verify all functionality

## Step 15: Set Up Monitoring

1. Set up UptimeRobot for basic uptime monitoring:

   - Go to https://uptimerobot.com
   - Add monitors for each service (frontend, backend, CDN)
   - Configure alert contacts

2. Configure Sentry for error tracking:
   - Create a project in Sentry
   - Add the Sentry DSN to your Railway environment variables
   - Verify error tracking by triggering a test error

## Troubleshooting

### Deployment Fails:

1. Check the build logs in Railway
2. Verify all environment variables are correctly set
3. Make sure all dependencies are properly specified
4. Check for any syntax errors in your code

### Database Connection Issues:

1. Verify the DATABASE_URL environment variable is correct
2. Check if the database service is running
3. Try connecting to the database from a local client

### Custom Domain Issues:

1. Verify DNS settings match Railway's recommendations
2. Wait for DNS propagation (can take up to 48 hours)
3. Check SSL certificate provisioning status

## Additional Resources

- [Railway Documentation](https://docs.railway.app/)
- [FastAPI Deployment Guide](https://fastapi.tiangolo.com/deployment/)
- [React Deployment Best Practices](https://create-react-app.dev/docs/deployment/)

## Automated Deployment Script

For convenience, you can use the provided setup script:

```bash
./scripts/setup-railway.sh
```

This script will:

1. Install the Railway CLI
2. Create a new Railway project
3. Configure basic services
4. Set up initial configuration

After running the script, you'll still need to:

1. Set environment variables
2. Deploy your services
3. Configure custom domains
