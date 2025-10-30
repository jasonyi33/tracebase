#!/usr/bin/env bash
# Run comprehensive SDK tests to verify all functionality

# Exit on error
set -e

# Display test header
echo "======================================================"
echo "        Running Tracebase SDK Tests"
echo "======================================================"
echo

# Change to SDK directory
cd "$(dirname "$0")/sdk"

# Check for Node.js dependencies
if [ ! -d "node_modules" ]; then
    echo "Installing Node.js dependencies..."
    npm install
fi

echo "Running SDK unit tests..."
npm test

echo "Building SDK bundle..."
npm run build

echo "Running SDK integration tests..."
npm run test:integration

echo "Running test coverage report..."
npm test -- --coverage

echo
echo "======================================================"
echo "        All SDK Tests Completed"
echo "======================================================"