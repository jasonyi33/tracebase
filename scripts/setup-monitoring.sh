#!/bin/bash

# Script to set up monitoring and error tracking for Tracebase
# This script configures Sentry integration and UptimeRobot monitoring

echo "=================================================="
echo "🔍 Setting up monitoring and error tracking"
echo "=================================================="

# Check if required variables are set
if [ -z "$SENTRY_AUTH_TOKEN" ]; then
    echo "Error: SENTRY_AUTH_TOKEN is not set. Please set this environment variable."
    echo "You can create a token at https://sentry.io/settings/account/api/auth-tokens/"
    exit 1
fi

if [ -z "$SENTRY_ORG" ]; then
    echo "Error: SENTRY_ORG is not set. Please set this environment variable."
    exit 1
fi

# Check if Sentry CLI is installed
if ! command -v sentry-cli &> /dev/null; then
    echo "Installing Sentry CLI..."
    npm install -g @sentry/cli
fi

# Create Sentry projects for each component
echo "Creating Sentry projects..."

# Create backend project
echo "Setting up backend project in Sentry..."
sentry-cli projects list --organization $SENTRY_ORG | grep "tracebase-backend" > /dev/null
if [ $? -ne 0 ]; then
    sentry-cli projects create --organization $SENTRY_ORG tracebase-backend --platform python
    echo "Created backend project in Sentry"
else
    echo "Backend project already exists in Sentry"
fi

# Create frontend project
echo "Setting up frontend project in Sentry..."
sentry-cli projects list --organization $SENTRY_ORG | grep "tracebase-frontend" > /dev/null
if [ $? -ne 0 ]; then
    sentry-cli projects create --organization $SENTRY_ORG tracebase-frontend --platform javascript-react
    echo "Created frontend project in Sentry"
else
    echo "Frontend project already exists in Sentry"
fi

# Create SDK project
echo "Setting up SDK project in Sentry..."
sentry-cli projects list --organization $SENTRY_ORG | grep "tracebase-sdk" > /dev/null
if [ $? -ne 0 ]; then
    sentry-cli projects create --organization $SENTRY_ORG tracebase-sdk --platform javascript
    echo "Created SDK project in Sentry"
else
    echo "SDK project already exists in Sentry"
fi

# Get DSN for each project
echo "Retrieving DSN for each project..."
BACKEND_DSN=$(sentry-cli projects get-dsn tracebase-backend --organization $SENTRY_ORG)
FRONTEND_DSN=$(sentry-cli projects get-dsn tracebase-frontend --organization $SENTRY_ORG)
SDK_DSN=$(sentry-cli projects get-dsn tracebase-sdk --organization $SENTRY_ORG)

echo "Backend DSN: $BACKEND_DSN"
echo "Frontend DSN: $FRONTEND_DSN"
echo "SDK DSN: $SDK_DSN"

# Create sample configuration files for each component
echo "Creating Sentry configuration files..."

# Backend configuration
cat > ./backend/app/core/sentry_config.py << EOL
"""Sentry configuration for error tracking."""

import sentry_sdk
from sentry_sdk.integrations.fastapi import FastApiIntegration
from sentry_sdk.integrations.sqlalchemy import SqlalchemyIntegration
from sentry_sdk.integrations.redis import RedisIntegration
from fastapi import FastAPI
import os

def init_sentry(app: FastAPI):
    """Initialize Sentry error tracking."""
    sentry_dsn = os.getenv("SENTRY_DSN", "$BACKEND_DSN")
    environment = os.getenv("ENVIRONMENT", "development")
    
    if sentry_dsn:
        sentry_sdk.init(
            dsn=sentry_dsn,
            environment=environment,
            integrations=[
                FastApiIntegration(),
                SqlalchemyIntegration(),
                RedisIntegration(),
            ],
            traces_sample_rate=0.2,  # Adjust based on traffic
            send_default_pii=False,  # Don't send PII
        )
        print(f"Sentry initialized for environment: {environment}")
    else:
        print("Sentry DSN not provided, skipping initialization")
EOL

echo "Created backend Sentry configuration"

# Frontend configuration
cat > ./frontend/src/utils/sentryConfig.ts << EOL
/**
 * Sentry configuration for error tracking in the frontend.
 */
import * as Sentry from '@sentry/react';

export const initSentry = () => {
  const dsn = import.meta.env.VITE_SENTRY_DSN || '$FRONTEND_DSN';
  const environment = import.meta.env.VITE_APP_ENV || 'development';
  
  if (dsn) {
    Sentry.init({
      dsn,
      environment,
      integrations: [new Sentry.BrowserTracing(), new Sentry.Replay()],
      tracesSampleRate: 0.1, // Adjust based on traffic
      replaysSessionSampleRate: 0.05,
      replaysOnErrorSampleRate: 0.5,
    });
    console.log(\`Sentry initialized for environment: \${environment}\`);
  } else {
    console.log('Sentry DSN not provided, skipping initialization');
  }
};

export const captureException = Sentry.captureException;
export const captureMessage = Sentry.captureMessage;
EOL

echo "Created frontend Sentry configuration"

# SDK configuration
cat > ./sdk/src/utils/error-tracking.ts << EOL
/**
 * Lightweight error tracking for the SDK.
 */
import { BrowserClient, Hub } from '@sentry/browser';

let hub: Hub | null = null;

/**
 * Initialize error tracking for the SDK.
 * This is a minimal implementation to keep the SDK bundle small.
 */
export const initErrorTracking = (options: { dsn?: string; environment?: string }) => {
  if (!options.dsn) {
    return false;
  }
  
  try {
    const client = new BrowserClient({
      dsn: options.dsn || '$SDK_DSN',
      environment: options.environment || 'production',
      release: 'tracebase-sdk@1.0.0',
      tracesSampleRate: 0.1,
      beforeSend: (event) => {
        // Remove PII (user ID, etc)
        if (event.user) {
          delete event.user;
        }
        
        // Don't report network errors as they're expected in offline mode
        const error = event.exception?.values?.[0];
        if (error?.type === 'NetworkError') {
          return null;
        }
        
        return event;
      }
    });
    
    hub = new Hub(client);
    return true;
  } catch (e) {
    console.error('Failed to initialize error tracking:', e);
    return false;
  }
};

/**
 * Capture an error for reporting.
 */
export const trackError = (error: Error, context?: Record<string, any>) => {
  if (!hub) return;
  
  hub.captureException(error, { 
    extra: context 
  });
};
EOL

echo "Created SDK error tracking configuration"

echo ""
echo "✅ Sentry projects and configuration created!"
echo ""
echo "Next steps:"
echo "1. Add the Sentry DSN values to your environment variables"
echo "2. Update your main application files to initialize Sentry"
echo "3. Deploy your application with error tracking enabled"
echo ""
echo "To add Sentry DSN to Railway:"
echo "railway variables set SENTRY_DSN=$BACKEND_DSN --service backend"
echo "railway variables set VITE_SENTRY_DSN=$FRONTEND_DSN --service frontend"
echo ""

# Create UptimeRobot configuration helper
echo "Creating UptimeRobot setup script..."

cat > ./scripts/setup-uptime-monitoring.js << EOL
/**
 * Script to set up UptimeRobot monitoring for Tracebase services.
 * 
 * To use this script:
 * 1. Get your UptimeRobot API key from https://uptimerobot.com/dashboard#apiKeys
 * 2. Run: UPTIMEROBOT_API_KEY=your-api-key node setup-uptime-monitoring.js
 */

const https = require('https');
const querystring = require('querystring');

const API_KEY = process.env.UPTIMEROBOT_API_KEY;
if (!API_KEY) {
  console.error('Error: UPTIMEROBOT_API_KEY environment variable is not set');
  process.exit(1);
}

// Define the monitors we want to create
const monitors = [
  {
    friendly_name: 'Tracebase Backend API',
    url: 'https://api.tracebase.io/health',
    type: 2, // HTTP
    interval: 300 // 5 minutes
  },
  {
    friendly_name: 'Tracebase Frontend App',
    url: 'https://app.tracebase.io',
    type: 2, // HTTP
    interval: 300 // 5 minutes
  },
  {
    friendly_name: 'Tracebase SDK CDN',
    url: 'https://cdn.tracebase.io/v1/tracebase.min.js',
    type: 2, // HTTP
    interval: 300 // 5 minutes
  }
];

/**
 * Create a monitor in UptimeRobot
 */
function createMonitor(monitor) {
  return new Promise((resolve, reject) => {
    // Prepare request data
    const postData = querystring.stringify({
      api_key: API_KEY,
      format: 'json',
      friendly_name: monitor.friendly_name,
      url: monitor.url,
      type: monitor.type,
      interval: monitor.interval
    });

    // Request options
    const options = {
      hostname: 'api.uptimerobot.com',
      port: 443,
      path: '/v2/newMonitor',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': postData.length
      }
    };

    // Make request
    const req = https.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (response.stat === 'ok') {
            resolve(\`Created monitor: \${monitor.friendly_name}\`);
          } else {
            reject(\`Failed to create monitor: \${monitor.friendly_name}, Error: \${JSON.stringify(response)}\`);
          }
        } catch (e) {
          reject(\`Error parsing response: \${e.message}\`);
        }
      });
    });
    
    req.on('error', (e) => {
      reject(\`Request error: \${e.message}\`);
    });
    
    req.write(postData);
    req.end();
  });
}

/**
 * Main function to create all monitors
 */
async function setupMonitors() {
  console.log('Setting up UptimeRobot monitors...');
  
  for (const monitor of monitors) {
    try {
      const result = await createMonitor(monitor);
      console.log(result);
    } catch (error) {
      console.error(error);
    }
  }
  
  console.log('UptimeRobot setup complete!');
}

// Run the setup
setupMonitors();
EOL

echo ""
echo "📊 Created UptimeRobot setup script"
echo ""
echo "To set up UptimeRobot monitoring:"
echo "1. Create an account at https://uptimerobot.com"
echo "2. Get your API key from the dashboard"
echo "3. Run: UPTIMEROBOT_API_KEY=your-api-key node scripts/setup-uptime-monitoring.js"
echo ""
echo "✅ Monitoring setup complete!"
echo "=================================================="