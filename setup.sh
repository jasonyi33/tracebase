#!/bin/bash
# Tracebase Development Environment Setup Script
# This script automates the setup process for new developers

set -e  # Exit on error

# Colors for output
RED='\033[0.31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper functions
print_header() {
    echo -e "\n${BLUE}================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}================================${NC}\n"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Main setup function
main() {
    print_header "Tracebase Development Environment Setup"

    # Check prerequisites
    print_header "Checking Prerequisites"

    # Check Python
    if command_exists python3; then
        PYTHON_VERSION=$(python3 --version | cut -d' ' -f2)
        print_success "Python $PYTHON_VERSION found"
    else
        print_error "Python 3 is not installed. Please install Python 3.11 or higher."
        exit 1
    fi

    # Check Node.js
    if command_exists node; then
        NODE_VERSION=$(node --version)
        print_success "Node.js $NODE_VERSION found"
    else
        print_error "Node.js is not installed. Please install Node.js 20 or higher."
        exit 1
    fi

    # Check npm
    if command_exists npm; then
        NPM_VERSION=$(npm --version)
        print_success "npm $NPM_VERSION found"
    else
        print_error "npm is not installed."
        exit 1
    fi

    # Check Docker (optional)
    if command_exists docker; then
        DOCKER_VERSION=$(docker --version | cut -d' ' -f3 | cut -d',' -f1)
        print_success "Docker $DOCKER_VERSION found"
        HAS_DOCKER=true
    else
        print_warning "Docker is not installed (optional, but recommended)"
        HAS_DOCKER=false
    fi

    # Backend setup
    print_header "Setting Up Backend (Python/FastAPI)"

    cd backend

    # Create virtual environment
    if [ ! -d "venv" ]; then
        print_info "Creating Python virtual environment..."
        python3 -m venv venv
        print_success "Virtual environment created"
    else
        print_success "Virtual environment already exists"
    fi

    # Activate virtual environment
    print_info "Activating virtual environment..."
    source venv/bin/activate

    # Upgrade pip
    print_info "Upgrading pip..."
    pip install --upgrade pip > /dev/null 2>&1
    print_success "pip upgraded"

    # Install dependencies
    print_info "Installing Python dependencies..."
    pip install -r requirements.txt > /dev/null 2>&1
    print_success "Python dependencies installed"

    # Install development dependencies
    if [ -f "pyproject.toml" ]; then
        print_info "Installing development dependencies..."
        pip install -e ".[dev]" > /dev/null 2>&1
        print_success "Development dependencies installed"
    fi

    # Setup environment variables
    if [ ! -f ".env" ]; then
        print_info "Creating .env file from template..."
        cp .env.example .env
        print_warning "Please edit backend/.env with your actual configuration"
    else
        print_success ".env file already exists"
    fi

    cd ..

    # Frontend setup
    print_header "Setting Up Frontend (React/TypeScript)"

    cd frontend

    # Install dependencies
    print_info "Installing frontend dependencies..."
    npm install > /dev/null 2>&1
    print_success "Frontend dependencies installed"

    # Setup environment variables
    if [ ! -f ".env" ]; then
        print_info "Creating .env file from template..."
        cp .env.example .env
        print_warning "Please edit frontend/.env with your actual configuration"
    else
        print_success ".env file already exists"
    fi

    cd ..

    # SDK setup
    print_header "Setting Up SDK (TypeScript)"

    cd sdk

    # Install dependencies
    print_info "Installing SDK dependencies..."
    npm install > /dev/null 2>&1
    print_success "SDK dependencies installed"

    # Build SDK
    print_info "Building SDK..."
    npm run build > /dev/null 2>&1
    print_success "SDK built successfully"

    cd ..

    # Root dependencies
    print_header "Setting Up Root Dependencies"

    if [ -f "package.json" ]; then
        print_info "Installing root dependencies..."
        npm install > /dev/null 2>&1
        print_success "Root dependencies installed"
    fi

    # Install pre-commit hooks
    print_header "Setting Up Pre-commit Hooks"

    if command_exists pre-commit; then
        print_info "Installing pre-commit hooks..."
        pre-commit install > /dev/null 2>&1
        print_success "Pre-commit hooks installed"
    else
        print_warning "pre-commit not found. Install with: pip install pre-commit"
    fi

    # Database setup (optional)
    if [ "$HAS_DOCKER" = true ]; then
        print_header "Database Setup (Optional)"
        read -p "Do you want to start the database with Docker Compose? (y/N) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            print_info "Starting database services..."
            docker-compose up -d supabase redis
            print_success "Database services started"

            # Wait for database to be ready
            print_info "Waiting for database to be ready..."
            sleep 5

            # Run migrations
            print_info "Running database migrations..."
            cd backend
            source venv/bin/activate
            alembic upgrade head
            print_success "Database migrations completed"
            cd ..
        fi
    fi

    # Completion message
    print_header "Setup Complete!"

    echo -e "${GREEN}Your Tracebase development environment is ready!${NC}\n"

    print_info "Next steps:"
    echo "1. Edit backend/.env and frontend/.env with your configuration"
    echo "2. Start the backend: cd backend && source venv/bin/activate && uvicorn main:app --reload"
    echo "3. Start the frontend: cd frontend && npm run dev"
    echo "4. Visit http://localhost:5174 in your browser"

    if [ "$HAS_DOCKER" = false ]; then
        echo ""
        print_warning "Docker not installed. You'll need to set up Supabase and Redis manually."
    fi

    echo ""
    print_info "For more information, see CONTRIBUTING.md"
    echo ""
}

# Run main function
main
