#!/bin/bash

# Code Coverage Analysis Script
# This script runs code coverage analysis for backend, frontend, and SDK components

echo "=================================================="
echo "🔍 Running Code Coverage Analysis for Tracebase"
echo "=================================================="

# Create directory for coverage reports
mkdir -p coverage-reports

# 1. Backend Coverage Analysis with pytest-cov
echo ""
echo "📊 Running backend coverage analysis..."
echo ""
cd backend
python -m pytest --cov=app --cov-report=xml:../coverage-reports/backend-coverage.xml --cov-report=term

# 2. Frontend Coverage Analysis with vitest
echo ""
echo "📊 Running frontend coverage analysis..."
echo ""
cd ../frontend
npm run test:coverage

# Move coverage report to the common directory
cp -r coverage/lcov-report ../coverage-reports/frontend-coverage-report
cp coverage/coverage-final.json ../coverage-reports/frontend-coverage.json

# 3. SDK Coverage Analysis with Jest
echo ""
echo "📊 Running SDK coverage analysis..."
echo ""
cd ../sdk
npm run test:coverage

# Move coverage report to the common directory
cp -r coverage/lcov-report ../coverage-reports/sdk-coverage-report
cp coverage/coverage-final.json ../coverage-reports/sdk-coverage.json

# 4. Generate summary report
echo ""
echo "📝 Generating coverage summary report..."
echo ""
cd ..

# Create summary markdown file
cat > coverage-reports/COVERAGE_SUMMARY.md << EOL
# Tracebase Code Coverage Summary

## Backend Coverage
- Coverage data available in \`backend-coverage.xml\`
- Run \`pytest --cov=app\` in the backend directory for detailed report

## Frontend Coverage
- Coverage report available in \`frontend-coverage-report\` directory
- Full details available in \`frontend-coverage.json\`

## SDK Coverage
- Coverage report available in \`sdk-coverage-report\` directory
- Full details available in \`sdk-coverage.json\`

## Coverage Thresholds
- Backend: Target 80% line coverage
- Frontend: Target 75% line coverage
- SDK: Target 90% line coverage

## How to Improve Coverage
1. Identify components with low coverage
2. Add specific test cases for untested logic
3. Focus on critical paths first (consent creation, verification, etc.)
4. Ensure all error handling code is tested

_Report generated on $(date)_
EOL

echo ""
echo "✅ Code coverage analysis completed!"
echo "📁 Reports available in the coverage-reports directory"
echo ""