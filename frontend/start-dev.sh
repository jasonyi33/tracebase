echo "🚀 Starting Tracebase Frontend Development Server..."
echo ""

#!/bin/bash
# Tracebase Frontend Dev Server Script (robust, always run from project root or anywhere)
set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Usage instructions
if [[ "$1" == "--help" || "$1" == "-h" ]]; then
    echo -e "\nUsage: bash start-dev.sh [--clean]\n"
    echo "- Always run from any directory; script will cd to frontend."
    echo "- Use --clean to clear Vite cache and dist before starting."
    exit 0
fi

# Always cd to the directory containing this script (frontend)
cd "$(dirname "$0")"

# Fail fast if npm is not installed
if ! command -v npm >/dev/null 2>&1; then
    echo -e "${RED}npm is not installed. Please install Node.js and npm first.${NC}"
    exit 1
fi

echo "🚀 Starting Tracebase Frontend Development Server..."

# Step 1: Check for existing processes on port 5174
echo "📡 Checking for processes on port 5174..."
if lsof -ti:5174 > /dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Port 5174 is in use. Clearing...${NC}"
    lsof -ti:5174 | xargs kill -9 2>/dev/null || true
    sleep 1
    echo -e "${GREEN}✓ Port cleared${NC}"
else
    echo -e "${GREEN}✓ Port 5174 is available${NC}"
fi

# Step 2: Clean Vite cache if requested
if [[ "$1" == "--clean" || "$1" == "-c" ]]; then
    echo "🧹 Cleaning Vite cache and build artifacts..."
    rm -rf node_modules/.vite dist .vite 2>/dev/null || true
    echo -e "${GREEN}✓ Cache cleaned${NC}"
fi

# Step 3: Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 node_modules not found. Installing dependencies..."
    npm install
    echo -e "${GREEN}✓ Dependencies installed${NC}"
fi

# Step 4: Kill any orphaned vite processes
echo "🔍 Checking for orphaned Vite processes..."
pkill -f "vite" 2>/dev/null || true
sleep 0.5
echo -e "${GREEN}✓ Cleanup complete${NC}"

# Step 5: Start the development server
echo "🎯 Starting Vite development server..."
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

# Start Vite with host flag for network access
npm run dev -- --host 0.0.0.0 --port 5174

# If Vite exits unexpectedly
echo -e "${RED}❌ Vite server stopped${NC}"
