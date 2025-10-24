#!/bin/bash

# Script to set up Railway production environment for Tracebase
# This script automates the initial configuration for Railway deployment

echo "=================================================="
echo "🚂 Setting up Railway production environment"
echo "=================================================="

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "Installing Railway CLI..."
    npm install -g @railway/cli
fi

# Login to Railway (this will open a browser for authentication)
echo "Please log in to Railway when the browser opens..."
railway login

# Create new Railway project
echo "Creating new Railway project: Tracebase Production..."
railway project create --name "Tracebase Production"

# Link current directory to the project
echo "Linking current directory to Railway project..."
railway link

# Add required services
echo "Adding Postgres database service..."
railway add --plugin postgres

echo "Adding Redis service..."
railway add --plugin redis

# Create environment variables file for Railway
echo "Creating railway.json configuration..."
cat > railway.json << EOL
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "echo 'Building Tracebase...'"
  },
  "deploy": {
    "numReplicas": 1,
    "startCommand": "cd backend && uvicorn app.main:app --host 0.0.0.0 --port \$PORT",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
EOL

# Create separate service for frontend
echo "Setting up frontend service configuration..."
mkdir -p railway
cat > railway/frontend.json << EOL
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "cd frontend && npm install && npm run build"
  },
  "deploy": {
    "numReplicas": 1,
    "startCommand": "cd frontend && npm run serve",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
EOL

echo ""
echo "✅ Railway setup complete!"
echo ""
echo "Next steps:"
echo "1. Set up environment variables in Railway dashboard"
echo "2. Connect GitHub repository to Railway"
echo "3. Deploy backend and frontend services"
echo ""
echo "Run 'railway up' to deploy the project"
echo ""