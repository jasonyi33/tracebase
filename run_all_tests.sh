#!/usr/bin/env bash
# Run all Tracebase tests

# Exit on error
set -e

# Display test header
echo "======================================================"
echo "        Running All Tracebase Tests"
echo "======================================================"
echo

# Get the directory of this script
SCRIPT_DIR="$(dirname "$0")"

# Run backend tests
echo "Running backend tests..."
"$SCRIPT_DIR/run_backend_tests.sh"
echo

# Run SDK tests
echo "Running SDK tests..."
"$SCRIPT_DIR/run_sdk_tests.sh"
echo

# Run frontend tests
echo "Running frontend tests..."
"$SCRIPT_DIR/run_frontend_tests.sh"
echo

echo "======================================================"
echo "        All Tests Completed Successfully"
echo "======================================================"