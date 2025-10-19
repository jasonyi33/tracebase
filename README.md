# Tracebase

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Backend Tests](https://github.com/tracebase/tracebase/actions/workflows/backend-tests.yml/badge.svg)](https://github.com/tracebase/tracebase/actions/workflows/backend-tests.yml)
[![Frontend Tests](https://github.com/tracebase/tracebase/actions/workflows/frontend-tests.yml/badge.svg)](https://github.com/tracebase/tracebase/actions/workflows/frontend-tests.yml)
[![SDK Tests](https://github.com/tracebase/tracebase/actions/workflows/sdk-tests.yml/badge.svg)](https://github.com/tracebase/tracebase/actions/workflows/sdk-tests.yml)

Tracebase is a blockchain-verified consent management platform for AI companies. It provides a complete solution for collecting, managing, and verifying user consent for data usage in AI training and other purposes.

## 📖 Documentation

For detailed documentation, see the [docs](./docs) directory:

- [API Documentation](./docs/api/README.md)
- [SDK Documentation](./docs/sdk/README.md)
- [Blockchain Integration](./docs/blockchain/README.md)
- [User Guides](./docs/user-guides/README.md)

## 🚀 Features

- **Blockchain-verified consent records**: Immutable proof of consent using Midnight blockchain
- **Consent modal UI**: Easy-to-integrate consent collection UI
- **Verification API**: Verify consent for datasets and individual users
- **CCPA compliance**: Tools for managing data rights under CCPA
- **JavaScript SDK**: Simple integration with web applications
- **Dashboard**: Admin interface for managing consent policies and records
- **Offline support**: Queue consent operations when offline

## 🏗️ Project Structure

```
/tracebase
  /backend          # FastAPI application
    /app
      /api          # API endpoints
      /core         # Core application logic
      /db           # Database models and migrations
      /services     # Business logic services
  /frontend         # React frontend application
    /src
      /components   # React components
      /pages        # Page components
      /api          # API client
      /hooks        # React hooks
  /sdk              # JavaScript SDK
    /src            # SDK source code
    /dist           # Compiled SDK
  /contracts        # Midnight blockchain contracts
  /docs             # Documentation
```

## 🛠️ Tech Stack

- **Backend**: Python 3.11, FastAPI, SQLAlchemy, Supabase
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS
- **SDK**: TypeScript, Rollup
- **Blockchain**: Midnight, Compact smart contracts
- **Testing**: Pytest, Jest, Playwright

## 📦 Installation

### Prerequisites

- Python 3.11+
- Node.js 20+
- PostgreSQL 15+
- Midnight SDK (for blockchain integration)

### Backend Setup

```bash
# Clone the repository
git clone https://github.com/tracebase/tracebase.git
cd tracebase

# Set up Python environment
cd backend
python -m venv venv
source venv/bin/activate  # or .\venv\Scripts\activate on Windows
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
alembic upgrade head

# Start the development server
uvicorn app.main:app --reload
```

### Frontend Setup

```bash
# In a new terminal
cd frontend
npm install
npm run dev
```

### SDK Development

```bash
# In a new terminal
cd sdk
npm install
npm run build:dev
```

## 🧪 Testing

### Running Backend Tests

```bash
cd backend
pytest
```

### Running Frontend Tests

```bash
cd frontend
npm test
npm run test:e2e  # Run Playwright end-to-end tests
```

### Running SDK Tests

```bash
cd sdk
npm test
```

### Code Coverage

```bash
# Run the coverage script
./scripts/run-coverage.sh
```

## � Testing

### Running Backend Tests

```bash
cd backend
pytest
```

### Running Frontend Tests

```bash
cd frontend
npm test
npm run test:e2e  # Run Playwright end-to-end tests
```

### Running SDK Tests

```bash
cd sdk
npm test
```

### Code Coverage

```bash
# Run the coverage script
./scripts/run-coverage.sh
```

## 🚀 Performance Optimization

Tracebase includes several performance optimization features:

### Blockchain Batch Processing

- **Adaptive Batch Timing**: Dynamically adjusts batch processing frequency based on queue size
- **Merkle Tree Caching**: Caches computed Merkle roots to avoid recalculation
- **Retry Logic**: Implements exponential backoff for blockchain transaction failures

```bash
# To analyze performance:
./scripts/analyze-performance.sh
```

### Frontend Optimization

- **Cursor-based Pagination**: Efficient pagination for large datasets
- **Virtualized Lists**: Renders only visible items in large tables
- **Debounced Search**: Prevents excessive API calls during search input

### SDK Optimization

```bash
# To optimize SDK bundle:
./scripts/optimize-sdk.sh

# To analyze bundle size:
cd sdk
npm run analyze
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
