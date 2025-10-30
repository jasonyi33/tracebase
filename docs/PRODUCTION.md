# Production Environment Documentation

This document outlines the production environment setup, access details, and maintenance procedures for the Tracebase application.

## Production URLs

| Service              | URL                                          | Description                    |
| -------------------- | -------------------------------------------- | ------------------------------ |
| Frontend Application | https://app.tracebase.io                     | Main web application for users |
| Backend API          | https://api.tracebase.io                     | REST API service               |
| SDK CDN              | https://cdn.tracebase.io/v1/tracebase.min.js | JavaScript SDK distribution    |
| Documentation        | https://docs.tracebase.io                    | API and SDK documentation      |

## Railway Dashboard Access

The production environment is hosted on Railway. To access the Railway dashboard:

1. Go to https://railway.app/dashboard
2. Log in with your authorized credentials (access must be granted by an admin)
3. Select the "Tracebase Production" project
4. From there, you can access:
   - Service logs
   - Environment variables
   - Deployment history
   - Database console

### Important Railway Dashboard Sections

- **Deployments**: View all deployment history and rollbacks
- **Variables**: Manage environment variables
- **Metrics**: View service health and resource usage
- **Logs**: Review service logs for debugging

## Service Architecture

The Tracebase production environment consists of the following services:

1. **Backend Service**

   - FastAPI application
   - Handles all API requests and blockchain anchoring
   - Scales automatically based on load

2. **Frontend Service**

   - React application served via Railway's static site hosting
   - Communicates with backend API

3. **Database Service**

   - PostgreSQL database hosted on Supabase
   - Contains all application data

4. **Redis Service**

   - Used for caching and background job queues
   - Improves API performance

5. **SDK CDN**
   - Cloudflare-hosted JavaScript SDK
   - Distributed globally via CDN edge locations

## Deployment Process

### Automatic Deployments

Deployments happen automatically when changes are merged to the `main` branch:

1. GitHub Actions CI/CD pipeline runs tests
2. If tests pass, Railway automatically deploys the new version
3. Health checks confirm the deployment is successful

### Manual Deployments

For manual deployments (emergency fixes, etc.):

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login to Railway
railway login

# Link to the project
railway project

# Deploy the current code
railway up
```

### Rollbacks

To roll back to a previous version:

1. Go to the Railway dashboard > Deployments
2. Find the desired previous deployment
3. Click "Rollback to this deployment"

## Monitoring and Alerts

### Uptime Monitoring

- UptimeRobot checks all services every 5 minutes
- Alerts are sent via email and Slack

### Error Tracking

- Sentry tracks all application errors
- Dashboard: https://sentry.io/organizations/tracebase/
- Critical errors trigger immediate alerts

### Performance Monitoring

- Railway provides basic resource monitoring
- For advanced metrics, we use Datadog

## Database Management

### Connection Details

Access the production database through the Supabase dashboard or directly:

```
Host: db.tracebase.io
Port: 5432
Database: tracebase_prod
User: [Contact admin for credentials]
```

### Backup Procedures

- Automatic daily backups at 2:00 AM UTC
- Retention: 30 days
- Manual backup command:
  ```bash
  pg_dump -h db.tracebase.io -U [username] -d tracebase_prod > backup_$(date +%Y%m%d).sql
  ```

## SDK Deployment

The SDK is deployed to Cloudflare when a new version is released:

1. Build the SDK bundle:

   ```bash
   cd sdk
   npm run build
   ```

2. Upload to Cloudflare:
   ```bash
   # Using Cloudflare Wrangler CLI
   wrangler publish
   ```

## Security Procedures

### API Key Rotation

To rotate production API keys:

1. Generate new API keys in the dashboard
2. Update any services using the old keys
3. Revoke the old keys after confirming everything works

### Access Management

Railway and database access should be strictly controlled:

- Use SSO where possible
- Regularly audit access permissions
- Remove access for departed team members immediately

## Troubleshooting Common Issues

### API Service Down

1. Check Railway dashboard for service status
2. Review logs for errors
3. Verify database connection is working
4. Check for recent deployments that might have caused issues
5. If needed, roll back to last known good deployment

### Blockchain Anchoring Issues

1. Check Midnight blockchain explorer for transaction status
2. Verify that the deployer wallet has sufficient funds
3. Check for RPC endpoint availability
4. Inspect blockchain service logs

### Database Connection Issues

1. Verify database service is running
2. Check connection limits and active connections
3. Review database logs for errors
4. Test connection from a separate client

## Contact Information

For urgent production issues, contact:

- **Primary On-Call**: [Name] - [Phone Number]
- **Secondary On-Call**: [Name] - [Phone Number]
- **DevOps Lead**: [Name] - [Phone Number]

## Scheduled Maintenance

Regular maintenance is performed on the first Sunday of each month from 2:00-4:00 AM UTC. During this time:

- Security patches are applied
- Database optimization is performed
- System updates are installed

Users are notified 72 hours in advance via email and in-app notifications.
