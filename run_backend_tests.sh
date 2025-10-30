#!/usr/bin/env bash
# Run comprehensive backend tests to verify all functionality

# Exit on error
set -e

# Display test header
echo "======================================================"
echo "        Running Tracebase Backend Tests"
echo "======================================================"
echo

# Change to backend directory
cd "$(dirname "$0")/backend"

# Check for Python environment
if [ -d "venv" ]; then
    echo "Activating Python virtual environment..."
    source venv/bin/activate
fi

# Check pytest is installed
if ! command -v pytest &> /dev/null; then
    echo "Installing pytest and requirements..."
    pip install -r requirements.txt
fi

echo "Running unit tests..."
pytest tests/ -v

echo "Running integration tests..."
pytest tests/integration/ -v

echo "Running test coverage report..."
pytest --cov=app tests/ --cov-report=term-missing

echo
echo "======================================================"
echo "        All Backend Tests Completed"
echo "======================================================"