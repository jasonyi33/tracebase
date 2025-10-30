#!/usr/bin/env bash
# Run comprehensive Frontend tests to verify all functionality

# Exit on error
set -e

# Display test header
echo "======================================================"
echo "        Running Tracebase Frontend Tests"
echo "======================================================"
echo

# Change to frontend directory
cd "$(dirname "$0")/frontend"

# Check for Node.js dependencies
if [ ! -d "node_modules" ]; then
    echo "Installing Node.js dependencies..."
    npm install
fi

echo "Running React component tests..."
npm test

echo "Building frontend..."
npm run build

echo "Running test coverage report..."
npm test -- --coverage

echo "Running end-to-end tests..."
if ! command -v npx playwright &> /dev/null; then
    echo "Installing Playwright..."
    npm install -D @playwright/test
    npx playwright install
fi

npx playwright test

echo
echo "======================================================"
echo "        All Frontend Tests Completed"
echo "======================================================"