# Tracebase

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
- **Multi-regulation support**: Automatic compliance with GDPR, CCPA/CPRA, LGPD, and PIPEDA
- **Geolocation-based detection**: Auto-detect user jurisdiction and recommend applicable regulation
- **Regulation-aware UI**: Consent modal adapts to regulation requirements (opt-in vs opt-out)
- **Consent modal UI**: Easy-to-integrate consent collection UI with regulation templates
- **Verification API**: Verify consent for datasets and individual users
- **Regulation validator**: Enforce regulation-specific metadata requirements
- **JavaScript SDK**: Simple integration with web applications
- **Dashboard**: Admin interface for managing consent policies and records
- **Offline support**: Queue consent operations when offline

### Supported Regulations

- **GDPR (EU)**: Explicit consent, granular purpose selection, DPO contact requirements
- **CCPA/CPRA (California)**: Opt-out model, "Do Not Sell" toggle, verified request process
- **LGPD (Brazil)**: Brazilian privacy law compliance, DPO email, lawful basis tracking
- **PIPEDA (Canada)**: Privacy officer designation, express/implied consent types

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

## 🚀 Quick Start (Demo Mode)

For local development without database setup, Tracebase supports demo mode:

```bash
# Clone the repository
git clone https://github.com/jasonyi33/tracebase.git
cd tracebase

# Start backend (demo mode automatically activates when no database)
cd backend
python -m venv venv
source venv/bin/activate  # or .\venv\Scripts\activate on Windows
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8088

# In a new terminal, start frontend
cd frontend
npm install
npm run dev

# Open browser to http://localhost:5174
# Login with: demo@tracebase.io / demo123
```

All API endpoints work in demo mode with mock data - no database or Supabase required!

## 📦 Full Installation

### Prerequisites

- Python 3.11+
- Node.js 20+
- PostgreSQL 15+ (or Supabase account)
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
# IMPORTANT: Set DATABASE_URL to your PostgreSQL connection string

# Run database migrations
alembic upgrade head

# Verify migration status
alembic current

# Start the development server
uvicorn app.main:app --reload
```

### Database Migrations

Tracebase uses Alembic for database schema management. The migrations are located in `backend/alembic/versions/`.

**Migration Order:**

1. `create_companies_table` - Base table for organizations
2. `create_api_keys_table` - API authentication keys
3. `create_policies_table` - Consent policies
4. `create_consent_events_table` - Consent records with blockchain anchoring

**Common Migration Commands:**

```bash
cd backend

# Apply all pending migrations
alembic upgrade head

# Check current migration version
alembic current

# View migration history
alembic history --verbose

# Rollback one migration
alembic downgrade -1

# Rollback to a specific revision
alembic downgrade <revision_id>

# Create a new migration
alembic revision -m "description"
```

**Database URL Configuration:**

Set the `DATABASE_URL` environment variable in `.env`:

```env
# For local PostgreSQL
DATABASE_URL=postgresql://postgres:password@localhost:5432/tracebase

# For Supabase
DATABASE_URL=postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres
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

## 📝 SDK Usage Examples

### Automatic Regulation Detection

The SDK can automatically detect user jurisdiction and adapt the consent modal accordingly:

```javascript
// import sdk
import { ConsentModal, GeolocationDetector } from '@tracebase/sdk';

// create modal with auto geolocation detection
const modal = new ConsentModal({
  userId: 'user-123',
  policyId: 'policy-uuid',
  purposes: [
    { id: 'ml_training', label: 'AI Model Training' },
    { id: 'analytics', label: 'Product Analytics' }
  ],
  dataTypes: [
    { id: 'chat_messages', label: 'Chat Messages' }
  ],
  autoDetectRegulation: true,
  apiUrl: 'https://api.tracebase.io'
});

// show modal - automatically adapts for user's regulation
const selection = await modal.show();

// selection includes detected regulation
console.log('regulation:', selection.regulation);  // 'GDPR', 'CCPA', 'LGPD', or 'PIPEDA'
console.log('jurisdiction:', selection.jurisdiction);
```

### Manual Geolocation Detection

```javascript
// detect user's jurisdiction
const detector = new GeolocationDetector('https://api.tracebase.io');
const location = await detector.detect();

console.log('country:', location.country);
console.log('recommended regulation:', location.regulation_recommended);
console.log('confidence:', location.confidence);

// cache result for 24 hours
// subsequent calls use cached data
const cachedLocation = await detector.detect();

// force refresh
const freshLocation = await detector.refresh();
```

### Regulation-Specific Modal Customization

```javascript
// gdpr modal (explicit consent required)
const gdprModal = new ConsentModal({
  regulation: 'GDPR',
  title: 'Cookie & Data Consent',
  description: 'We respect your privacy under GDPR...',
  // ...
});

// ccpa modal (opt-out model)
const ccpaModal = new ConsentModal({
  regulation: 'CCPA',
  showDoNotSellToggle: true,
  title: 'Your Privacy Rights',
  description: 'California residents have the right to opt out...',
  // ...
});
```

For complete SDK documentation, see [docs/sdk/README.md](./docs/sdk/README.md).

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

This project is licensed under the UC Berkeley License. The SDK component is specifically marked with this license in its package.json file.
