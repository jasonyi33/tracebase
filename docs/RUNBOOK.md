# Tracebase Production Runbook

This runbook contains standard procedures for maintaining and troubleshooting the Tracebase production environment.

## Common Production Tasks

### Daily Checks

- [ ] Review Sentry for new errors
- [ ] Check Railway dashboard for service health
- [ ] Verify Midnight blockchain integration is working
- [ ] Check Supabase database connection health
- [ ] Verify CDN availability for SDK

### Monitoring Production

#### Accessing Logs

1. Go to Railway dashboard at https://railway.app/dashboard
2. Select "Tracebase Production" project
3. Select the service (backend, frontend)
4. Click on the "Logs" tab

#### Sentry Error Monitoring

1. Go to Sentry dashboard at https://sentry.io
2. Select the "Tracebase" project
3. View issues dashboard for both backend and frontend projects

#### Uptime Monitoring

1. Go to UptimeRobot dashboard at https://uptimerobot.com
2. Check status of all monitored endpoints:
   - API health check: https://api.tracebase.io/health
   - Frontend: https://app.tracebase.io
   - SDK CDN: https://cdn.tracebase.io/v1/tracebase.min.js

## Deployment Procedures

### Deploying a New Release

1. Merge PR into `main` branch
2. GitHub Actions CI/CD will automatically deploy to Railway
3. Monitor deployment progress in GitHub Actions
4. Verify deployment succeeded in Railway dashboard
5. Run post-deployment tests: `./scripts/production-test.sh`

### Manual Deployment

If CI/CD deployment fails or manual deployment is needed:

1. Go to Railway dashboard
2. Select the service to deploy
3. Click "Deploy" button
4. Wait for deployment to complete
5. Verify application is running

### Rolling Back a Deployment

1. Go to Railway dashboard
2. Select the service to roll back
3. Go to "Deployments" tab
4. Find the previous working deployment
5. Click "Rollback to this deployment"
6. Verify application is running on the rollback version

## Database Operations

### Running Migrations in Production

```bash
# From local machine, targeting production
export DATABASE_URL="postgresql://user:pass@db.production.supabase.co:5432/postgres"
cd backend
alembic upgrade head
```

### Creating Database Backups

1. Go to Supabase dashboard
2. Select the "Tracebase Production" project
3. Go to "Database" > "Backups"
4. Click "Create backup"
5. Download backup when complete

### Restoring Database Backups

1. Go to Supabase dashboard
2. Select the "Tracebase Production" project
3. Go to "Database" > "Backups"
4. Select backup to restore
5. Click "Restore"
6. Confirm restoration

## Emergency Procedures

### Production Outage

1. Check Railway dashboard for service status
2. Review logs for error messages
3. If recent deployment caused issue, roll back to previous deployment
4. If database issue, check Supabase dashboard
5. If needed, scale up resources in Railway
6. Update status page and notify affected customers
7. Document incident for post-mortem

### Security Incident

1. Assess scope and severity of incident
2. If API keys compromised:
   - Revoke affected API keys
   - Generate new API keys
   - Notify affected customers securely
3. If database compromised:
   - Temporarily disable public access
   - Investigate unauthorized access
   - Apply security fixes
4. Document incident and response
5. Conduct security review

### Blockchain Anchoring Issues

1. Check Midnight blockchain explorer for transaction status
2. Verify backend logs for blockchain service errors
3. Check if any consents are stuck in "pending_anchor" status
4. Run the following command to reprocess pending consents:

```bash
# Run from backend directory
python -m app.scripts.reprocess_pending_consents
```

## Performance Tuning

### Scaling Services

1. Go to Railway dashboard
2. Select the service to scale
3. Go to "Settings" > "Scaling"
4. Adjust the settings:
   - Backend: Increase max instances for horizontal scaling
   - Database: Increase resources for vertical scaling

### Optimizing Database

1. Review slow queries in Supabase dashboard
2. Check existing indexes and create new indexes for common queries
3. Run ANALYZE on tables with frequent updates

## SDK CDN Management

### Deploying New SDK Version

1. Update version in `sdk/package.json`
2. Run deployment script:

```bash
./scripts/deploy-sdk-cdn.sh
```

3. Verify new version is available on CDN
4. Update documentation with new version

## Contact Information

### Emergency Contacts

- **Primary On-call**: oncall@tracebase.io (routes to current on-call engineer)
- **Secondary Contact**: devops@tracebase.io
- **Emergency Hotline**: +1-555-TRACE-911

### Service Providers

- **Railway Support**: https://railway.app/support
- **Supabase Support**: https://supabase.com/support
- **Cloudflare Support**: https://support.cloudflare.com
- **Midnight Blockchain Support**: support@midnight.network
