---
applyTo: "**"
---

# copilot-instructions.md
This file provides comprehensive guidance to GitHub Copilot when working with Tracebase, a blockchain-verified consent management platform for AI companies.

## Core Development Philosophy

### KISS (Keep It Simple, Stupid)

Simplicity should be a key goal in design. Choose straightforward solutions over complex ones whenever possible. Simple solutions are easier to understand, maintain, and debug.

Stop utilizing demo modes, everything should be built for testnet, stop using fillers, if anything is necessary prompt the user to provide it.

In addition, stop creating md files that are not directly related to the project, and stop creating files that are not directly related to the project. Focus on the core functionality and avoid unnecessary abstractions.

### YAGNI (You Aren't Gonna Need It)

Avoid building functionality on speculation. Implement features only when they are needed, not when you anticipate they might be useful in the future. Focus on the MVP requirements in the PRD before adding post-MVP features.

### Write tests, commit; code, iterate, commit

This is an Anthropic-favorite workflow for changes that are easily verifiable with unit, integration, or end-to-end tests. Test-driven development (TDD) becomes even more powerful with agentic coding:
1 Ask CoPilot to write tests based on expected input/output pairs. Be explicit about the fact that you’re doing test-driven development so that it avoids creating mock implementations, even for functionality that doesn’t exist yet in the codebase.
2 Tell Copilot to run the tests and confirm they fail. Explicitly telling it not to write any implementation code at this stage is often helpful.
3 Ask Copilot to commit the tests when you’re satisfied with them.
4 Ask Copilot to write code that passes the tests, instructing it not to modify the tests. Tell Copilot to keep going until all tests pass. It will usually take a few iterations for Copilot to write code, run the tests, adjust the code, and run the tests again.
1 At this stage, it can help to ask it to verify with independent subagents that the implementation isn’t overfitting to the tests
5 Ask Copilot to commit the code once you’re satisfied with the changes.
Copilot performs best when it has a clear target to iterate against—a visual mock, a test case, or another kind of output. By providing expected outputs like tests, Copilot can make changes, evaluate results, and incrementally improve until it succeeds.

### Design Principles

- **Dependency Inversion**: High-level modules should not depend on low-level modules. Both should depend on abstractions.
- **Open/Closed Principle**: Software entities should be open for extension but closed for modification.
- **Single Responsibility**: Each function, class, and module should have one clear purpose.
- **Fail Fast**: Check for potential errors early and raise exceptions immediately when issues occur.

## 🧱 Code Structure & Modularity

### File and Function Limits

- **Never create a file longer than 500 lines of code**. If approaching this limit, refactor by splitting into modules.
- **Functions should be under 50 lines** with a single, clear responsibility.
- **Classes should be under 100 lines** and represent a single concept or entity.
- **Organize code into clearly separated modules**, grouped by feature or responsibility.
- **Line length should be max 100 characters** following TypeScript/Prettier standards
- **Use TypeScript strict mode** for all source files

### Project Architecture

Follow the Tracebase monorepo architecture with clear separation of concerns:

```
/tracebase
  /backend           # FastAPI application (Python 3.11+)
    /app
      /api
        /v1
          /endpoints
            consent.py      # Consent CRUD endpoints
            policies.py     # Policy CRUD endpoints
            verification.py # Verification API endpoints
            ccpa.py         # CCPA compliance endpoints
      /core
        config.py     # Configuration management
        security.py   # API key authentication
      /db
        database.py   # Supabase client
        migrations/   # Alembic migrations
      /models
        consent.py    # Pydantic model (ConsentRecord)
      /schemas
        consent.py    # Pydantic schemas
        policy.py
      /services
        consent_service.py      # Business logic (demo mode + Supabase)
        mock_blockchain_service.py
        midnight_blockchain_service.py
        merkle_tree.py          # For batch anchoring
        geolocation_service.py  # Async geolocation lookups
    /tests
      test_consent.py
      test_policies.py
      test_verification.py
      conftest.py
    main.py          # FastAPI entry point

  /frontend          # React 18 + Vite + TypeScript
    /src
      /components
        /common
          Header.tsx
          Sidebar.tsx
          Table.tsx
          Modal.tsx
      /pages
        Login.tsx
        Dashboard.tsx
        ApiKeys.tsx
        Policies.tsx
        Consents.tsx
        ProofPage.tsx # Public verification page
      /hooks
        useConsents.ts  # React Query hooks
        usePolicies.ts
      /api
        client.ts       # API client
      /store
        authStore.ts    # Zustand state
      /types
        index.ts        # TypeScript types

  /sdk               # TypeScript SDK for CDN
    /src
      index.ts       # Main entry point
      client.ts      # Core SDK client
      modal.ts       # Consent modal UI
      queue.ts       # Offline queue (IndexedDB)
      types.ts       # TypeScript definitions
    /tests
      client.test.ts
      modal.test.ts

  /contracts         # Midnight blockchain contracts
    consent_anchor.compact   # Anchor contract
    deploy.py               # Deployment script

  docker-compose.yml        # Multi-service config
  .github/workflows/ci.yml  # CI/CD pipeline
```

## 🛠️ Development Environment

### Tech Stack & Development Environment

Tracebase uses a modern stack optimized for developer productivity and scalability:

```bash
# Backend (Python 3.11+)
cd backend
python -m venv venv
source venv/bin/activate  # or .\venv\Scripts\activate on Windows
pip install -r requirements.txt

# Core backend dependencies
pip install fastapi uvicorn supabase pydantic python-jose passlib pytest pytest-asyncio httpx alembic

# Install Midnight SDK for blockchain integration
pip install midnight-sdk merkletools

# Frontend (React 18 + Vite + TypeScript)
cd frontend
npm install

# Frontend dependencies
npm install react react-dom @tanstack/react-query zustand
npm install tailwindcss @headlessui/react recharts
npm install @supabase/supabase-js

# SDK (TypeScript)
cd sdk
npm install
npm install rollup rollup-plugin-typescript2 --save-dev
npm install idb --save  # IndexedDB wrapper for offline queue
```

### Development Commands

```bash
# Backend
cd backend
uvicorn main:app --reload  # Start dev server
pytest  # Run tests
pytest --cov  # Test coverage
alembic upgrade head  # Run migrations
alembic revision --autogenerate -m "description"  # Create migration

# Frontend
cd frontend
npm run dev  # Start dev server
npm test  # Run tests
npm run build  # Production build

# SDK
cd sdk
npm run build  # Bundle for CDN
npm test  # Run tests

# Docker
docker-compose up  # Start all services
docker-compose up backend  # Start only backend
docker-compose build  # Rebuild containers

# Midnight contracts
cd contracts
python deploy.py --testnet  # Deploy to testnet
```

## 📋 Style & Conventions

### TypeScript Style Guide

- **Follow TypeScript best practices** with these specific choices:
  - Line length: 100 characters (configured in Prettier)
  - Use double quotes for strings
  - Use trailing commas in multi-line structures
  - Use semicolons consistently
- **Always use TypeScript strict mode** with explicit type annotations
- **Format with Prettier** for consistent code style
- **Use Zod** for runtime data validation and type inference

### Documentation Standards

Use TSDoc for all public functions, classes, and modules:

````typescript
/**
 * Record user consent for specific data collection purposes
 *
 * @param userId - Company's user identifier (will be hashed)
 * @param policyId - UUID of the consent policy
 * @param purposes - Array of consented purposes (e.g., ['ml_training', 'analytics'])
 * @param dataTypes - Array of data types (e.g., ['chat_messages', 'user_profile'])
 * @param retentionPeriod - How long data will be stored (e.g., '2_years')
 * @returns Promise resolving to consent record with blockchain proof
 *
 * @throws {ValidationError} When required fields are missing
 * @throws {BlockchainError} When anchoring to blockchain fails
 *
 * @example
 * ```typescript
 * const consent = await recordConsent(
 *   "user-123",
 *   "550e8400-e29b-41d4-a716-446655440000",
 *   ["ml_training", "product_improvement"],
 *   ["chat_messages"],
 *   "2_years"
 * );
 * ```
 */
export async function recordConsent(
  userId: string,
  policyId: string,
  purposes: string[],
  dataTypes: string[],
  retentionPeriod?: string
): Promise<ConsentRecord> {
  // Implementation here
}
````

### Naming Conventions

- **Variables and functions**: `camelCase`
- **Classes and interfaces**: `PascalCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Private methods/properties**: `private` keyword (not underscore prefix)
- **Type aliases**: `PascalCase`
- **Enum values**: `PascalCase`
- **Compact contracts**: `snake_case` (following Compact conventions)
- **File names**: `kebab-case.ts` or `PascalCase.tsx` for React components

## 🧪 Testing Strategy

### Test-Driven Development (TDD)

1. **Write the test first** - Define expected behavior before implementation
2. **Watch it fail** - Ensure the test actually tests something
3. **Write minimal code** - Just enough to make the test pass
4. **Refactor** - Improve code while keeping tests green
5. **Repeat** - One test at a time

### Testing Best Practices

```typescript
// Use pytest for backend testing
import pytest
from app.services.consent_service import ConsentService
from app.schemas.consent import ConsentCreate

@pytest.fixture
def consent_service():
    return ConsentService()

@pytest.fixture
def valid_consent_data():
    return ConsentCreate(
        user_id="user-123",
        policy_id="550e8400-e29b-41d4-a716-446655440000",
        purposes=["ml_training", "product_improvement"],
        data_types=["chat_messages"],
        retention_period="2_years"
    )

# Use descriptive test names
def test_create_consent_generates_user_id_hash(consent_service, valid_consent_data):
    """Test that user_id is properly hashed when creating consent"""
    consent = consent_service.create_consent(valid_consent_data, "company-123")

    assert consent.user_id == valid_consent_data.user_id
    assert consent.user_id_hash is not None
    assert consent.user_id_hash != valid_consent_data.user_id
    assert len(consent.user_id_hash) == 64  # SHA-256 hex length

# Test status and initial blockchain state
def test_new_consent_has_pending_anchor_status(consent_service, valid_consent_data):
    """Test that new consents start with 'pending_anchor' status"""
    consent = consent_service.create_consent(valid_consent_data, "company-123")

    assert consent.status == "pending_anchor"
    assert consent.blockchain_tx_id is None
    assert consent.anchored_at is None

# Test revocation functionality
def test_revoke_consent_sets_revoked_fields(consent_service, valid_consent_data):
    """Test that revocation properly updates the consent record"""
    consent = consent_service.create_consent(valid_consent_data, "company-123")
    revoked = consent_service.revoke_consent(consent.consent_id, "user_request")

    assert revoked.revoked is True
    assert revoked.revoked_at is not None
    assert revoked.revocation_reason == "user_request"
```

### Test Organization

- **Unit tests**: Test individual functions/methods in isolation
- **Integration tests**: Test component interactions and API endpoints
- **Contract tests**: Test Compact smart contracts and ZK circuits
- **End-to-end tests**: Test complete user workflows with Playwright
- Keep test files in `__tests__` directories or adjacent with `.test.ts` suffix
- Use Jest setup files for shared test utilities
- Aim for 80%+ code coverage, focusing on critical blockchain anchoring paths

## 🚨 Error Handling

### Exception Best Practices

```typescript
// Create custom error classes for domain-specific errors
export class TracebaseError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly context?: Record<string, unknown>
  ) {
    super(message);
    this.name = "TracebaseError";
  }
}

export class ValidationError extends TracebaseError {
  constructor(message: string, field: string) {
    super(message, "VALIDATION_ERROR", { field });
    this.name = "ValidationError";
  }
}

export class BlockchainError extends TracebaseError {
  constructor(message: string, txType: string) {
    super(message, "BLOCKCHAIN_ERROR", { txType });
    this.name = "BlockchainError";
  }
}

// Use Result pattern for better error handling
export type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E };

export async function recordConsentWithRetry(
  userId: string,
  policyId: string,
  purposes: string[],
  dataTypes: string[]
): Promise<Result<ConsentRecord, TracebaseError>> {
  try {
    const consent = await recordConsent(userId, policyId, purposes, dataTypes);
    return { success: true, data: consent };
  } catch (error) {
    const traceError = new TracebaseError(
      `Failed to record consent: ${error.message}`,
      "CONSENT_RECORDING_FAILED"
    );
    return { success: false, error: traceError };
  }
}

// API key authentication
export class ApiKeyManager {
  private apiKeys = new Map<string, string>();

  generateApiKey(
    keyType: "publishable" | "secret",
    environment: "test" | "live"
  ): string {
    const prefix =
      environment === "test"
        ? keyType === "publishable"
          ? "tb_test_pk_"
          : "tb_test_sk_"
        : keyType === "publishable"
        ? "tb_live_pk_"
        : "tb_live_sk_";

    // Generate random key with secure crypto
    const randomBytes = crypto.randomBytes(24).toString("hex");
    const key = `${prefix}${randomBytes}`;
    return key;
  }

  async cleanup(): Promise<void> {
    if (this.client) {
      // Proper cleanup of IPFS connection
      this.client = null;
    }
  }
}
```

### Logging Strategy

```typescript
import winston from "winston";

// Configure structured logging
export const logger = winston.createLogger({
  level: process.env.NODE_ENV === "development" ? "debug" : "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: "tracebase" },
  transports: [
    new winston.transports.File({ filename: "error.log", level: "error" }),
    new winston.transports.File({ filename: "combined.log" }),
    new winston.transports.Console({
      format: winston.format.simple(),
    }),
  ],
});

// Decorator for logging function execution
export function logExecution<T extends (...args: any[]) => any>(
  target: any,
  propertyName: string,
  descriptor: TypedPropertyDescriptor<T>
): TypedPropertyDescriptor<T> {
  const method = descriptor.value!;

  descriptor.value = ((...args: any[]) => {
    const correlationId = crypto.randomUUID();
    logger.debug("Function execution started", {
      function: propertyName,
      correlationId,
      args: process.env.NODE_ENV === "development" ? args : "[REDACTED]",
    });

    try {
      const result = method.apply(target, args);

      if (result instanceof Promise) {
        return result
          .then((res) => {
            logger.debug("Function execution completed", {
              function: propertyName,
              correlationId,
            });
            return res;
          })
          .catch((error) => {
            logger.error("Function execution failed", {
              function: propertyName,
              correlationId,
              error: error.message,
              stack: error.stack,
            });
            throw error;
          });
      }

      logger.debug("Function execution completed", {
        function: propertyName,
        correlationId,
      });
      return result;
    } catch (error) {
      logger.error("Function execution failed", {
        function: propertyName,
        correlationId,
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }) as T;

  return descriptor;
}

// Usage example
export class ConsentService {
  @logExecution
  async createConsentRecord(
    userId: string,
    policyId: string,
    purposes: string[],
    dataTypes: string[]
  ): Promise<ConsentRecord> {
    // Implementation here
    logger.info("Creating consent record", {
      hasUserId: !!userId,
      policyId,
      purposeCount: purposes.length,
    });
  }
}
```

## 🔧 Configuration Management

### Environment Variables and Settings

```typescript
import { z } from "zod";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Define configuration schema with Zod
const configSchema = z.object({
  // Application settings
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().default(3000),

  // Database settings
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url().default("redis://localhost:6379"),

  // Midnight/Blockchain settings
  MIDNIGHT_NETWORK: z.enum(["testnet", "mainnet"]).default("testnet"),
  MIDNIGHT_RPC_URL: z.string().url(),
  DEPLOYER_PRIVATE_KEY: z.string().min(64),

  // IPFS settings
  IPFS_GATEWAY: z.string().url().default("https://ipfs.infura.io"),
  IPFS_PROJECT_ID: z.string(),
  IPFS_PROJECT_SECRET: z.string(),

  // Security settings
  JWT_SECRET: z.string().min(32),
  CORS_ORIGIN: z.string().url(),

  // Frontend settings (for Vite)
  VITE_API_URL: z.string().url().optional(),
  VITE_WS_URL: z.string().url().optional(),
  VITE_MIDNIGHT_NETWORK: z.string().optional(),
  VITE_DEMO_MODE: z.coerce.boolean().default(false),
});

export type Config = z.infer<typeof configSchema>;

// Validate and export configuration
export const config: Config = configSchema.parse(process.env);

// Helper function to get network-specific settings
export function getMidnightConfig() {
  return {
    network: config.MIDNIGHT_NETWORK,
    rpcUrl: config.MIDNIGHT_RPC_URL,
    deployerKey: config.DEPLOYER_PRIVATE_KEY,
  };
}

// Helper function to get IPFS settings
export function getIPFSConfig() {
  return {
    gateway: config.IPFS_GATEWAY,
    projectId: config.IPFS_PROJECT_ID,
    projectSecret: config.IPFS_PROJECT_SECRET,
  };
}

// Usage example
import { config, getMidnightConfig } from "./config";

export class MidnightService {
  private midnightConfig = getMidnightConfig();

  async deployContract() {
    logger.info("Deploying to network", {
      network: this.midnightConfig.network,
      rpcUrl: this.midnightConfig.rpcUrl,
    });
  }
}
```

## 🏗️ Data Models and Validation

### TypeScript Types and Zod Schemas for Consent Management

```typescript
import { z } from "zod";

// Consent purpose types
export const ConsentPurposeSchema = z.enum([
  "ml_training",
  "analytics",
  "product_improvement",
  "marketing",
  "research",
]);
export type ConsentPurpose = z.infer<typeof ConsentPurposeSchema>;

// Data type categories
export const DataTypeSchema = z.enum([
  "chat_messages",
  "user_profile",
  "behavioral_data",
  "usage_statistics",
  "generated_content",
]);
export type DataType = z.infer<typeof DataTypeSchema>;

// Consent policy validation
export const ConsentPolicySchema = z.object({
  id: z.string().uuid(),
  company_id: z.string().uuid(),
  name: z.string().min(3).max(100),
  description: z.string().min(10),
  version: z.string(),
  available_purposes: z.array(ConsentPurposeSchema),
  available_data_types: z.array(DataTypeSchema),
  retention_periods: z.array(
    z.enum(["30_days", "90_days", "1_year", "2_years", "5_years"])
  ),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  is_active: z.boolean(),
});

export type ConsentPolicy = z.infer<typeof ConsentPolicySchema>;

// Consent record schema
export const ConsentRecordSchema = z.object({
  consent_id: z.string().uuid(),
  user_id: z.string(),
  user_id_hash: z.string().length(64), // SHA-256 hex
  company_id: z.string().uuid(),
  policy_id: z.string().uuid(),
  policy_version: z.string(),
  purposes: z.array(ConsentPurposeSchema),
  data_types: z.array(DataTypeSchema),
  retention_period: z.string(),
  status: z.enum(["pending_anchor", "anchored", "revoked", "expired"]),
  proof_hash: z.string(), // Blockchain proof hash
  blockchain_tx_id: z.string().nullable(),
  merkle_path: z.array(z.string()).nullable(),
  created_at: z.string().datetime(),
  anchored_at: z.string().datetime().nullable(),
  revoked: z.boolean().default(false),
  revoked_at: z.string().datetime().nullable(),
  revocation_reason: z.string().nullable(),
  expires_at: z.string().datetime().nullable(),
});

export type ConsentRecord = z.infer<typeof ConsentRecordSchema>;

// API key schema
export const ApiKeySchema = z.object({
  id: z.string().uuid(),
  company_id: z.string().uuid(),
  name: z.string(),
  key_prefix: z.string(),
  key_hash: z.string(), // Hashed API key
  type: z.enum(["publishable", "secret"]),
  environment: z.enum(["test", "live"]),
  created_at: z.string().datetime(),
  last_used_at: z.string().datetime().nullable(),
  revoked: z.boolean().default(false),
  revoked_at: z.string().datetime().nullable(),
});

export type ApiKey = z.infer<typeof ApiKeySchema>;

// Verification schema
export const VerificationRecordSchema = z.object({
  id: z.string().uuid(),
  consent_id: z.string().uuid(),
  verified_at: z.string().datetime(),
  verification_method: z.enum(["merkle_proof", "direct"]),
  verification_result: z.boolean(),
  verifier_ip: z.string().nullable(),
  verification_token: z.string().nullable(),
});

export type VerificationRecord = z.infer<typeof VerificationRecordSchema>;

// Database models with validation
export class ConsentRecordModel {
  constructor(
    public readonly consent_id: string,
    public readonly user_id: string,
    public readonly user_id_hash: string,
    public readonly company_id: string,
    public readonly policy_id: string,
    public readonly purposes: ConsentPurpose[],
    public readonly data_types: DataType[],
    public readonly created_at: Date = new Date()
  ) {
    // Validate user_id_hash format
    if (!/^[a-f0-9]{64}$/.test(user_id_hash)) {
      throw new Error("Invalid user_id_hash format");
    }
  }

  static fromJSON(data: unknown): ConsentRecordModel {
    const parsed = z
      .object({
        consent_id: z.string().uuid(),
        user_id: z.string(),
        user_id_hash: z.string(),
        company_id: z.string().uuid(),
        policy_id: z.string().uuid(),
        purposes: z.array(ConsentPurposeSchema),
        data_types: z.array(DataTypeSchema),
        created_at: z.string().datetime(),
      })
      .parse(data);

    return new ConsentRecordModel(
      parsed.consent_id,
      parsed.user_id,
      parsed.user_id_hash,
      parsed.company_id,
      parsed.policy_id,
      parsed.purposes,
      parsed.data_types,
      new Date(parsed.created_at)
    );
  }

  toJSON() {
    return {
      consent_id: this.consent_id,
      user_id: this.user_id,
      user_id_hash: this.user_id_hash,
      company_id: this.company_id,
      policy_id: this.policy_id,
      purposes: this.purposes,
      data_types: this.data_types,
      created_at: this.created_at.toISOString(),
    };
  }
}

// API request/response types
export const CreateConsentRequestSchema = z.object({
  user_id: z.string().min(1),
  policy_id: z.string().uuid(),
  purposes: z.array(ConsentPurposeSchema),
  data_types: z.array(DataTypeSchema),
  retention_period: z.string().optional(),
});

export const CreateConsentResponseSchema = z.object({
  consent_id: z.string().uuid(),
  status: z.enum(["pending_anchor", "anchored"]),
  created_at: z.string().datetime(),
});

export type CreateConsentRequest = z.infer<typeof CreateConsentRequestSchema>;
export type CreateConsentResponse = z.infer<typeof CreateConsentResponseSchema>;
```

## 🔄 Git Workflow

### Branch Strategy

- `main` - Production-ready code (protected)
- `develop` - Integration branch for features
- `feature/*` - New features (e.g., `feature/zk-proof-generation`)
- `fix/*` - Bug fixes (e.g., `fix/wallet-connection`)
- `contracts/*` - Smart contract updates (e.g., `contracts/consent-anchor`)
- `docs/*` - Documentation updates
- `refactor/*` - Code refactoring
- `test/*` - Test additions or fixes

### Commit Message Format

Never include AI assistance references in commit messages

```
<type>(<scope>): <subject>

<body>

<footer>
```

Types: feat, fix, docs, style, refactor, test, chore, contracts

Examples:

```
feat(consent): implement batch anchoring for consent events

- Add Merkle tree service for efficient blockchain anchoring
- Implement 15-minute batch processing cron job
- Store Merkle proofs for each consent

feat(consent): implement batch anchoring for consent events

- Add Merkle tree service for efficient blockchain anchoring
- Implement 15-minute batch processing cron job
- Store Merkle proofs for each consent

contracts(consent-anchor): deploy to Midnight testnet

- Update contract with gas optimizations
- Add batch verification capability
- Configure deployment scripts for testnet

fix(sdk): resolve offline queue persistence issues

- Increase IndexedDB storage limit to handle 100 queued events
- Add exponential backoff retry logic
- Improve error handling for offline scenarios
```

### Hackathon-Specific Workflow

```bash
# Quick feature development during hackathon
git checkout main
git pull origin main
git checkout -b feature/proof-generation
# Make changes
git add -A
git commit -m "feat(consent): add batch anchoring with merkle proofs"
git push origin feature/proof-generation
# Create PR and merge quickly after review
```

## 🗄️ Database Schema & API Standards

### Consent Management Database Schema

Entity-specific primary keys for the consent management domain:

```sql
-- Core tables for consent management
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  domain VARCHAR(255),
  logo_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE consent_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id),
  name VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  version VARCHAR(20) NOT NULL,
  available_purposes TEXT[] NOT NULL,
  available_data_types TEXT[] NOT NULL,
  retention_periods TEXT[] NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE consent_records (
  consent_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL,
  user_id_hash CHAR(64) NOT NULL,
  company_id UUID REFERENCES companies(id),
  policy_id UUID REFERENCES consent_policies(id),
  policy_version VARCHAR(20) NOT NULL,
  purposes TEXT[] NOT NULL,
  data_types TEXT[] NOT NULL,
  retention_period VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending_anchor',
  proof_hash VARCHAR(66) NOT NULL,
  blockchain_tx_id VARCHAR(66),
  merkle_path TEXT[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  anchored_at TIMESTAMP,
  revoked BOOLEAN DEFAULT false,
  revoked_at TIMESTAMP,
  revocation_reason TEXT,
  expires_at TIMESTAMP
);

CREATE TABLE api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id),
  name VARCHAR(100) NOT NULL,
  key_prefix VARCHAR(20) NOT NULL,
  key_hash VARCHAR(100) NOT NULL,
  type VARCHAR(20) NOT NULL,
  environment VARCHAR(10) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_used_at TIMESTAMP,
  revoked BOOLEAN DEFAULT false,
  revoked_at TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_consent_user ON consent_records(user_id_hash);
CREATE INDEX idx_consent_company ON consent_records(company_id);
CREATE INDEX idx_consent_policy ON consent_records(policy_id);
CREATE INDEX idx_api_keys_company ON api_keys(company_id);
CREATE INDEX idx_policies_company ON consent_policies(company_id);
```

### API Route Standards

```typescript
import { Router } from "express";
import { z } from "zod";

// RESTful API routes for consent management
const router = Router();

// Authentication routes
router.post("/api/v1/auth/login", loginUser);
router.post("/api/v1/auth/logout", logoutUser);
router.get("/api/v1/auth/profile", getProfile);

// Consent routes
router.post("/api/v1/consents", createConsent);
router.get("/api/v1/consents/:consentId", getConsent);
router.get("/api/v1/consents/user/:userId", getUserConsents);
router.post("/api/v1/consents/:consentId/revoke", revokeConsent);

// Policy routes
router.post("/api/v1/policies", createPolicy);
router.get("/api/v1/policies/:policyId", getPolicy);
router.get("/api/v1/policies", listPolicies);
router.put("/api/v1/policies/:policyId", updatePolicy);

// API key routes
router.post("/api/v1/api-keys", createApiKey);
router.get("/api/v1/api-keys", listApiKeys);
router.post("/api/v1/api-keys/:keyId/revoke", revokeApiKey);

// Verification routes
router.post("/api/v1/verify/:consentId", verifyConsent);
router.get("/api/v1/verify/token/:token", verifyConsentByToken);

// Analytics routes
router.get("/api/v1/analytics/consents", getConsentAnalytics);
router.get("/api/v1/analytics/verifications", getVerificationAnalytics);
```

### Repository Pattern for TypeScript

```typescript
import { Pool } from "pg";
import { z } from "zod";

export abstract class BaseRepository<T> {
  constructor(
    protected db: Pool,
    protected tableName: string,
    protected schema: z.ZodType<T>
  ) {}

  async findById(id: string): Promise<T | null> {
    const result = await this.db.query(
      `SELECT * FROM ${this.tableName} WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) return null;
    return this.schema.parse(result.rows[0]);
  }

  async create(data: Omit<T, "id" | "createdAt" | "updatedAt">): Promise<T> {
    const columns = Object.keys(data).join(", ");
    const values = Object.values(data);
    const placeholders = values.map((_, i) => `$${i + 1}`).join(", ");

    const result = await this.db.query(
      `INSERT INTO ${this.tableName} (${columns}) VALUES (${placeholders}) RETURNING *`,
      values
    );

    return this.schema.parse(result.rows[0]);
  }
}

// Usage for consent management domain
export class ConsentRepository extends BaseRepository<ConsentRecord> {
  constructor(db: Pool) {
    super(db, "consent_records", ConsentRecordSchema);
  }

  async findByUserId(
    userId: string,
    companyId: string
  ): Promise<ConsentRecord[]> {
    const result = await this.db.query(
      "SELECT * FROM consent_records WHERE user_id = $1 AND company_id = $2",
      [userId, companyId]
    );

    return result.rows.map((row) => this.schema.parse(row));
  }
}
```

## 📝 Documentation Standards

### Code Documentation

- Every module should have TSDoc comments explaining its purpose
- Public functions must have complete TSDoc documentation
- Complex ZK logic should have inline comments with `// Reason:` prefix
- Keep README.md updated with setup instructions and Compact compilation steps
- Maintain CHANGELOG.md for version history

### API Documentation with OpenAPI

```typescript
import { Request, Response } from "express";
import swaggerJSDoc from "swagger-jsdoc";

/**
 * @swagger
 * /api/v1/consents:
 *   post:
 *     summary: Record user consent for data collection purposes
 *     tags: [Consents]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - policyId
 *               - purposes
 *               - dataTypes
 *             properties:
 *               userId:
 *                 type: string
 *                 description: User identifier (will be hashed)
 *               policyId:
 *                 type: string
 *                 format: uuid
 *                 description: ID of the consent policy
 *               purposes:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: [ml_training, analytics, product_improvement, marketing, research]
 *                 description: Purposes for data collection
 *               dataTypes:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: [chat_messages, user_profile, behavioral_data, usage_statistics, generated_content]
 *                 description: Types of data being collected
 *               retentionPeriod:
 *                 type: string
 *                 enum: [30_days, 90_days, 1_year, 2_years, 5_years]
 *                 description: How long data will be retained
 *     responses:
 *       201:
 *         description: Consent record created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 consentId:
 *                   type: string
 *                   format: uuid
 *                 status:
 *                   type: string
 *                   enum: [pending_anchor, anchored]
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 */
export async function createConsent(req: Request, res: Response) {
  // Implementation with proper error handling
}
```

### Compact Contract Documentation

```typescript
// consent_anchor.compact - Main contract for consent verification

/**
 * Compact contract for blockchain-verified consent anchoring
 *
 * This contract enables companies to anchor user consent records
 * to the blockchain for immutable verification.
 *
 * Supported features:
 * - Individual consent anchoring
 * - Batch anchoring via Merkle trees
 * - Consent verification with proofs
 * - Revocation tracking
 */
contract ConsentAnchor {
    // State variables for access control and anchoring tracking
    field authorized_companies: Map<PublicKey, Bool>;
    field anchor_count: Map<PublicKey, Uint64>;

    /**
     * Verify consent record with Merkle proof
     *
     * @param consent_hash - Hash of the consent record
     * @param merkle_root - Root hash anchored to blockchain
     * @param merkle_proof - Proof path from consent to root
     * @returns Bool - True if proof is valid
     */
    function verify_consent(
        consent_hash: Hash,
        merkle_root: Hash,
        merkle_proof: MerkleProof
    ) -> Bool {
        // Merkle proof verification logic
        // Reason: Validate that this specific consent is part of a batch
        assert(verify_merkle_proof(consent_hash, merkle_root, merkle_proof));

        // Update verification count
        let current_count = anchor_count.get(msg.sender) || 0u64;
        anchor_count.set(msg.sender, current_count + 1u64);

        return true;
    }
}
```

## � Compact Smart Contract Development

### Compact Language Best Practices

```typescript
// Use descriptive names for contract functions
contract ConsentAnchor {
    // State should be minimal for gas efficiency
    field consent_registry: Map<PublicKey, Hash>;
    field anchoring_timestamps: Map<PublicKey, Uint64>;

    /**
     * Batch anchoring for multiple consent records
     * Optimized for gas efficiency
     */
    function anchor_consent_batch(
        merkle_root: Hash,
        consents_count: Uint64,
        company_id: PublicKey
    ) -> Bool {
        // Reason: Use built-in hash functions for efficiency
        let timestamp = now();

        // Verify authorized company
        assert(is_authorized(company_id));

        // Store the batch root
        consent_registry.set(company_id, merkle_root);
        anchoring_timestamps.set(company_id, timestamp);

        // Record anchoring event
        emit ConsentBatchAnchored {
            company: company_id,
            root: merkle_root,
            count: consents_count,
            timestamp: timestamp
        };

        return true;
    }

    // Helper function for verifying consent data hash
    private function verify_merkle_proof(
        consent_hash: Hash,
        merkle_root: Hash,
        proof: MerkleProof
    ) -> Bool {
        // Implement Merkle proof verification logic
        let current = consent_hash;

        for node in proof.path {
            if proof.directions[i] {
                current = hash(current, node);
            } else {
                current = hash(node, current);
            }
        }

        return current == merkle_root;
    }
}
```

### Circuit Optimization Guidelines

- **Minimize constraints**: Each assertion adds to proof size and generation time
- **Use efficient hash functions**: Poseidon is optimized for ZK circuits
- **Batch operations**: Group similar checks to reduce circuit complexity
- **Avoid loops**: Use fixed-size arrays and unroll loops when possible
- **Optimize field arithmetic**: Prefer addition over multiplication

### Deployment and Testing

```bash
# Compile Compact contract
compactc compile contracts/consent-anchor/src/consent_anchor.compact

# Format Compact code
format-compact contracts/consent-anchor/src/

# Run circuit tests
npm test -- --testPathPattern=circuits

# Deploy to Midnight testnet
cd contracts && npm run deploy:testnet

# Verify contract on explorer
npm run verify:testnet -- --contract-address <deployed_address>
```

## 🚀 Performance Considerations

### TypeScript & Blockchain Anchoring Optimization

- **Profile Merkle tree generation** - Use performance marks to identify bottlenecks
- **Cache computed proofs** in Redis with appropriate TTL
- **Use Web Workers** for proof generation to prevent UI blocking
- **Implement proof queues** for concurrent processing
- **Optimize IPFS uploads** with compression and chunking
- **Database query optimization** with proper indexing

### Example Performance Optimization

```typescript
import { performance } from "perf_hooks";

export class OptimizedConsentService {
  private proofCache = new Map<string, ConsentProof>();

  @logExecution
  async generateConsentProof(
    consentRecord: ConsentRecord,
    companyId: string
  ): Promise<ConsentProof> {
    const cacheKey = `consent:${consentRecord.consent_id}:${companyId}`;

    // Check cache first
    const cached = this.proofCache.get(cacheKey);
    if (cached && this.isProofValid(cached)) {
      logger.debug("Returning cached consent proof", { cacheKey });
      return cached;
    }

    const startTime = performance.now();

    try {
      // Use Web Worker for Merkle tree generation
      const proof = await this.generateProofInWorker({
        type: "CONSENT_PROOF",
        consentRecord,
        companyId,
      });

      const endTime = performance.now();
      logger.info("Consent proof generated", {
        duration: endTime - startTime,
        merklePathLength: proof.merklePath.length,
        proofSize: proof.proof.length,
      });

      // Cache successful proof
      this.proofCache.set(cacheKey, proof);

      return proof;
    } catch (error) {
      logger.error("Consent proof generation failed", {
        duration: performance.now() - startTime,
        error: error.message,
      });
      throw error;
    }
  }

  private async generateProofInWorker(params: ProofParams): Promise<ZKProof> {
    return new Promise((resolve, reject) => {
      const worker = new Worker("./proof-generation-worker.js");

      worker.postMessage(params);

      worker.onmessage = (event) => {
        if (event.data.success) {
          resolve(event.data.proof);
        } else {
          reject(new Error(event.data.error));
        }
        worker.terminate();
      };

      // 30 second timeout
      setTimeout(() => {
        worker.terminate();
        reject(new Error("Proof generation timeout"));
      }, 30000);
    });
  }
}

// IPFS optimization with compression
export class OptimizedIPFSService {
  async uploadConsentProof(consent: ConsentRecord): Promise<ConsentProof> {
    const startTime = performance.now();

    // Compress before encryption
    const compressed = await this.compressData(JSON.stringify(consent));
    const encrypted = await this.encryptData(compressed);

    // Upload to IPFS with chunking for large files
    const cid = await this.uploadWithChunking(encrypted);

    logger.info("Consent proof uploaded to IPFS", {
      originalSize: JSON.stringify(consent).length,
      compressedSize: compressed.length,
      uploadTime: performance.now() - startTime,
      cid,
    });

    return {
      cid,
      encryptionKey: this.encryptionKey,
      hash: this.computeHash(encrypted),
      metadata: {
        uploadedAt: new Date().toISOString(),
        fileSize: encrypted.length,
        compressionType: "gzip",
      },
    };
  }
}
```

## 🛡️ Security Best Practices

### Consent Management Security Guidelines

- **Never commit secrets** - Use environment variables for all keys and sensitive data
- **Validate all inputs** with Zod schemas before processing
- **Hash user IDs** before storage to protect user privacy
- **Use parameterized queries** for all database operations
- **Implement rate limiting** especially for API endpoints
- **Keep dependencies updated** with npm audit and automated security scanning
- **Use HTTPS everywhere** including IPFS gateways and Midnight RPC endpoints
- **Implement proper API key authentication** with secure validation
- **Never log sensitive data** - user identifiers, API keys, or consent details

### Cryptographic Security Implementation

```typescript
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  createHash,
} from "crypto";
import { secp256k1 } from "@noble/curves/secp256k1";
import { sha256 } from "@noble/hashes/sha256";

export class CryptoService {
  private static readonly ALGORITHM = "aes-256-gcm";
  private static readonly KEY_LENGTH = 32;
  private static readonly IV_LENGTH = 16;
  private static readonly TAG_LENGTH = 16;

  /**
   * Hash user ID for privacy preservation
   * CRITICAL: This is the primary protection for user identity
   */
  static hashUserId(userId: string, companyId: string): string {
    try {
      // Create a hash with company ID as salt for namespace isolation
      const hash = createHash("sha256");
      hash.update(userId);
      hash.update(companyId);

      return hash.digest("hex");
    } catch (error) {
      logger.error("User ID hashing failed", { error: error.message });
      throw new TracebaseError("Failed to hash user ID", "HASHING_FAILED");
    }
  }

  /**
   * Encrypt sensitive data
   * CRITICAL: Protect data with strong encryption
   */
  static encryptData(
    data: string,
    password: string
  ): { encrypted: string; iv: string; tag: string; salt: string } {
    try {
      // Generate secure random values
      const salt = randomBytes(32);
      const iv = randomBytes(this.IV_LENGTH);

      // Derive key using PBKDF2
      const key = crypto.pbkdf2Sync(
        password,
        salt,
        100000,
        this.KEY_LENGTH,
        "sha256"
      );

      // Encrypt with AES-256-GCM
      const cipher = createCipheriv(this.ALGORITHM, key, iv);

      let encrypted = cipher.update(data, "utf8", "hex");
      encrypted += cipher.final("hex");

      const tag = cipher.getAuthTag();

      return {
        encrypted,
        iv: iv.toString("hex"),
        tag: tag.toString("hex"),
        salt: salt.toString("hex"),
      };
    } catch (error) {
      logger.error("Data encryption failed", { error: error.message });
      throw new TracebaseError("Failed to encrypt data", "ENCRYPTION_FAILED");
    }
  }

  /**
   * Generate secure commitment hash for genome data
   * Uses SHA-256 for blockchain compatibility
   */
  static generateCommitmentHash(
    encryptedData: string,
    patientAddress: string,
    nonce: string
  ): string {
    const hash = createHash("sha256");
    hash.update(encryptedData);
    hash.update(patientAddress);
    hash.update(nonce);
    return "0x" + hash.digest("hex");
  }

  /**
   * Verify wallet signature for authentication
   * CRITICAL: Prevents unauthorized access to patient data
   */
  static verifyWalletSignature(
    message: string,
    signature: string,
    publicKey: string
  ): boolean {
    try {
      const messageHash = sha256(Buffer.from(message, "utf8"));
      const sig = secp256k1.Signature.fromDER(signature);
      return secp256k1.verify(sig, messageHash, publicKey);
    } catch (error) {
      logger.warn("Wallet signature verification failed", {
        error: error.message,
        publicKey: publicKey.slice(0, 10) + "...", // Log partial key only
      });
      return false;
    }
  }

  /**
   * Generate secure random tokens for session management
   */
  static generateSecureToken(length: number = 32): string {
    return randomBytes(length).toString("hex");
  }

  /**
   * Create proof binding to prevent replay attacks
   * Binds proof to specific patient and timestamp
   */
  static createProofBinding(
    proofData: string,
    patientAddress: string,
    timestamp: number
  ): string {
    const hash = createHash("sha256");
    hash.update(proofData);
    hash.update(patientAddress);
    hash.update(timestamp.toString());
    return hash.digest("hex");
  }
}

// Rate limiting for proof generation endpoints
export const proofGenerationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit to 5 proof generations per 15 minutes
  message: {
    error: "Too many proof generation requests",
    retryAfter: "15 minutes",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Wallet authentication middleware
export async function authenticateWallet(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ error: "Missing or invalid authorization header" });
    }

    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, config.JWT_SECRET) as any;

    // Verify wallet address format
    if (!/^0x[a-fA-F0-9]{40}$/.test(decoded.walletAddress)) {
      return res.status(401).json({ error: "Invalid wallet address format" });
    }

    req.user = {
      walletAddress: decoded.walletAddress,
      role: decoded.role || "patient",
    };

    next();
  } catch (error) {
    logger.warn("Wallet authentication failed", { error: error.message });
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}
```

## 🔍 Debugging Tools

### Python & FastAPI Debugging

```bash
# Enable debug mode for FastAPI
uvicorn main:app --reload --log-level=debug

# Interactive debugging with Python debugger
python -m pdb backend/main.py

# Backend debugging with VS Code
# Add this to .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "FastAPI",
      "type": "python",
      "request": "launch",
      "module": "uvicorn",
      "args": ["main:app", "--reload"]
    }
  ]
}

# Frontend debugging with Vite
npm run dev -- --debug

# Debug Midnight contracts
python -m pdb contracts/deploy.py

# Memory profiling with memory_profiler
pip install memory_profiler
python -m memory_profiler backend/main.py

# API request logging
export LOG_LEVEL=DEBUG
uvicorn main:app --reload
```

### Blockchain Anchoring Debugging

```typescript
import time
import logging

class BlockchainDebugger:
    """Debug tools for blockchain anchoring operations"""

    @staticmethod
    def debug_anchoring(logger, batch_size=None):
        """Decorator for debugging blockchain anchoring operations"""
        def decorator(func):
            async def wrapper(*args, **kwargs):
                start_time = time.time()
                logger.debug(f"Starting blockchain anchoring batch of {batch_size or 'unknown'} consents")

                try:
                    result = await func(*args, **kwargs)

                    end_time = time.time()
                    duration = round((end_time - start_time) * 1000)

                    logger.debug(f"Completed blockchain anchoring in {duration}ms", {
                        "duration_ms": duration,
                        "batch_size": batch_size or len(args[1]) if len(args) > 1 else "unknown",
                        "tx_id": result.get("tx_id") if result else None
                    })

                    return result
                except Exception as e:
                    end_time = time.time()
                    duration = round((end_time - start_time) * 1000)

                    logger.error(f"Failed blockchain anchoring after {duration}ms", {
                        "duration_ms": duration,
                        "error": str(e),
                        "batch_size": batch_size or len(args[1]) if len(args) > 1 else "unknown"
                    })
                    raise
            return wrapper
        return decorator

    @staticmethod
    def debug_merkle_tree(leaves, root, proofs):
        """Debug Merkle tree generation"""
        logger = logging.getLogger("merkle")
        logger.debug(f"Generated Merkle tree with {len(leaves)} leaves", {
            "root": root,
            "tree_depth": BlockchainDebugger._calculate_depth(len(leaves)),
            "sample_proof_length": len(proofs[0]) if proofs and len(proofs) > 0 else 0
        })

        # Verify a few sample proofs
        for i in range(min(3, len(leaves))):
            from app.services.merkle_tree import MerkleTree
            is_valid = MerkleTree.verify_proof(leaves[i], proofs[i], root)
            logger.debug(f"Proof validation for leaf {i}: {is_valid}")

        return True

    @staticmethod
    def _calculate_depth(num_leaves):
        """Calculate Merkle tree depth from number of leaves"""
        import math
        return math.ceil(math.log2(num_leaves)) if num_leaves > 0 else 0

# Usage in blockchain service
class BlockchainService:
    @BlockchainDebugger.debug_anchoring(logging.getLogger("blockchain"), batch_size=50)
    async def anchor_batch(self, hashes):
        """Anchor a batch of hashes to the blockchain"""
        # Implementation here
        return {"tx_id": "midnight-tx-12345"}

    async def process_pending_consents(self):
        """Process all pending consents and anchor to blockchain"""
        from app.services.merkle_tree import MerkleTree

        # Get pending consents
        pending_consents = await self.get_pending_consents()

        if not pending_consents:
            return

        # Extract hashes
        hashes = [consent.proof_hash for consent in pending_consents]

        # Build Merkle tree
        merkle_tree = MerkleTree()
        merkle_tree.build_tree(hashes)
        root = merkle_tree.get_root()

        # Generate proofs for each hash
        proofs = [merkle_tree.get_proof(hash_val) for hash_val in hashes]

        # Debug Merkle tree
        BlockchainDebugger.debug_merkle_tree(hashes, root, proofs)

        # Anchor root hash to blockchain
        result = await self.anchor_batch([root])

        # Update consents with blockchain info and Merkle proofs
        # ... implementation continues
```

## 📊 Monitoring and Observability

### Consent Management Monitoring

```typescript
import { createPrometheusMetrics } from "prom-client";
import { EventEmitter } from "events";

// Define metrics for consent management operations
export const metrics = {
  consentProofGenerationDuration: new Histogram({
    name: "consent_proof_generation_duration_seconds",
    help: "Time taken to generate consent proofs",
    labelNames: ["proof_type", "success"],
    buckets: [0.1, 0.5, 1, 5, 10, 30, 60],
  }),

  consentRecords: new Counter({
    name: "consent_records_total",
    help: "Total number of consent records",
    labelNames: ["status", "has_merkle_proof"],
  }),

  verificationRequests: new Counter({
    name: "verification_requests_total",
    help: "Total verification requests",
    labelNames: ["verification_method", "success"],
  }),

  apiKeyUsage: new Counter({
    name: "api_key_usage_total",
    help: "Total API key usage",
    labelNames: ["key_type", "operation"],
  }),

  blockchainAnchors: new Gauge({
    name: "blockchain_anchors_total",
    help: "Number of anchors on blockchain",
    labelNames: ["company_id"],
  }),
};

// Event-driven monitoring system
export class ConsentMonitor extends EventEmitter {
  constructor() {
    super();
    this.setupEventListeners();
  }

  private setupEventListeners() {
    // Monitor consent creation
    this.on("consent:creation:started", (data) => {
      logger.info("Consent record creation started", {
        correlationId: data.correlationId,
        policyId: data.policyId,
        userIdHash: data.userIdHash?.slice(0, 10) + "...",
        timestamp: new Date().toISOString(),
      });
    });

    this.on("consent:creation:completed", (data) => {
      metrics.consentProofGenerationDuration.observe(
        { proof_type: "creation", success: "true" },
        data.duration / 1000
      );

      logger.info("Consent record creation completed", {
        correlationId: data.correlationId,
        consentId: data.consentId,
        duration: data.duration,
        merkleTreeSize: data.merkleTreeSize,
        proofSize: data.proofSize,
        success: true,
      });
    });

    this.on("consent:creation:failed", (data) => {
      metrics.consentProofGenerationDuration.observe(
        { proof_type: "creation", success: "false" },
        data.duration / 1000
      );

      logger.error("Consent record creation failed", {
        correlationId: data.correlationId,
        policyId: data.policyId,
        duration: data.duration,
        error: data.error,
        success: false,
      });
    });

    // Monitor consent anchoring
    this.on("consent:anchoring:started", (data) => {
      logger.info("Consent anchoring started", {
        correlationId: data.correlationId,
        companyId: data.companyId,
        batchSize: data.batchSize,
        timestamp: new Date().toISOString(),
      });
    });

    this.on("consent:anchoring:completed", (data) => {
      metrics.consentRecords.inc({
        status: "anchored",
        has_merkle_proof: "true",
      });

      logger.info("Consent anchoring completed", {
        correlationId: data.correlationId,
        blockchainTxId: data.blockchainTxId,
        merkleRoot: data.merkleRoot,
        batchSize: data.batchSize,
        anchoringDuration: data.duration,
        success: true,
      });
    });

    // Monitor verification requests
    this.on("verification:request:created", (data) => {
      metrics.verificationRequests.inc({
        verification_method: data.method,
        success: "created",
      });

      logger.info("Verification request created", {
        requestId: data.requestId,
        verifierIp: data.verifierIp,
        consentId: data.consentId,
        method: data.method,
        timestamp: new Date().toISOString(),
      });
    });

    // Monitor API key usage
    this.on("api:key:used", (data) => {
      logger.info("API key used", {
        keyPrefix: data.keyPrefix,
        operation: data.operation,
        userAgent: data.userAgent,
        timestamp: new Date().toISOString(),
      });
    });

    this.on("api:key:created", (data) => {
      metrics.apiKeyUsage.inc({
        key_type: data.keyType,
        operation: "created",
      });

      logger.info("API key created", {
        keyType: data.keyType,
        environment: data.environment,
        companyId: data.companyId,
        keyPrefix: data.keyPrefix,
      });
    });
  }

  // Emit events with correlation IDs for tracing
  emitConsentCreationStarted(policyId: string, userIdHash: string) {
    const correlationId = crypto.randomUUID();
    this.emit("consent:creation:started", {
      correlationId,
      policyId,
      userIdHash,
      timestamp: Date.now(),
    });
    return correlationId;
  }

  emitConsentCreationCompleted(
    correlationId: string,
    consentId: string,
    duration: number,
    merkleTreeSize: number,
    proofSize: number
  ) {
    this.emit("consent:creation:completed", {
      correlationId,
      consentId,
      duration,
      merkleTreeSize,
      proofSize,
    });
  }
}

// Health check endpoint for monitoring
export function setupHealthChecks(app: Express) {
  app.get("/health", async (req, res) => {
    const health = {
      status: "healthy",
      timestamp: new Date().toISOString(),
      services: {
        database: await checkDatabaseHealth(),
        redis: await checkRedisHealth(),
        ipfs: await checkIPFSHealth(),
        midnight: await checkMidnightHealth(),
      },
    };

    const isHealthy = Object.values(health.services).every(
      (service) => service.status === "healthy"
    );

    res.status(isHealthy ? 200 : 503).json(health);
  });

  app.get("/metrics", async (req, res) => {
    res.set("Content-Type", "text/plain");
    res.end(await register.metrics());
  });
}

// Global monitor instance
export const monitor = new ConsentMonitor();
```

## 📚 Useful Resources

### Midnight Framework & Compact

- **Midnight Developer Docs**: https://docs.midnight.network - PRIMARY REFERENCE
- **Compact Language Guide**: https://docs.midnight.network/develop/tutorial
- **Midnight.js SDK**: https://github.com/midnight-network/midnight-js
- **Create Midnight App**: https://github.com/kaleababayneh/create-midnight-app
- **Compact Compiler Manual**: Located in `/compact docs/Compact Compiler Manual Page _ Midnight Docs.pdf`
- **ZK Circuit Examples**: https://github.com/midnight-network/compact-examples

### TypeScript & Development Tools

- **TypeScript Handbook**: https://www.typescriptlang.org/docs/
- **Zod Documentation**: https://zod.dev/ - Runtime type validation
- **Jest Testing Framework**: https://jestjs.io/docs/getting-started
- **Vite Build Tool**: https://vitejs.dev/guide/
- **Node.js Best Practices**: https://github.com/goldbergyoni/nodebestpractices

### Zero-Knowledge Proofs & Cryptography

- **ZK-SNARKs Explained**: https://blog.ethereum.org/2016/12/05/zksnarks-in-a-nutshell/
- **Noble Cryptography Libraries**: https://github.com/paulmillr/noble-curves
- **IPFS Documentation**: https://docs.ipfs.tech/
- **Web3 Security Best Practices**: https://consensys.github.io/smart-contract-best-practices/

### Privacy & Consent Management Domain

- **GDPR Compliance Guide**: https://gdpr-info.eu/
- **CCPA Compliance Guide**: https://oag.ca.gov/privacy/ccpa
- **IAB Transparency and Consent Framework**: https://iabeurope.eu/transparency-consent-framework/
- **NIST Privacy Framework**: https://www.nist.gov/privacy-framework

## ⚠️ Important Notes

### Critical Security Reminders

- **NEVER LOG USER IDS** - User identifiers must never appear in logs, even in development
- **ALWAYS HASH USER IDS** - User IDs must be hashed before storage to protect privacy
- **VERIFY PROOF INTEGRITY** - Always validate Merkle proofs for blockchain anchoring
- **USE SECURE RANDOMNESS** - Use cryptographically secure random number generation for all keys and nonces
- **VALIDATE API KEYS** - Always verify API keys before processing consent operations

### Development Guidelines

- **NEVER ASSUME OR GUESS** - When in doubt about Compact syntax or Midnight APIs, consult documentation
- **Always verify smart contract addresses** before deployment or interaction
- **Keep COPILOT.md updated** when adding new patterns or dependencies
- **Test Merkle tree generation thoroughly** - Batch anchoring must be reliable and efficient
- **Document your decisions** - Especially contract design choices and cryptographic implementations
- **Follow the PRD requirements** - Refer to `PRD.md` for functional requirements

### Hackathon-Specific Notes

- **Demo path MUST work flawlessly** - Focus error handling on the main demo flow
- **Time box features** - 48 hours is limited, prioritize core consent management functionality
- **Cache expensive operations** - Merkle proof generation, IPFS uploads, and contract compilation
- **Prepare fallback strategies** - Have offline demo data ready in case of network issues
- **Track progress against FR requirements** - Reference the PRD's functional requirements list

## 🔍 Search Command Requirements

**CRITICAL**: Always use `rg` (ripgrep) for fast code searching in the tracebase codebase:

```bash
# ❌ Don't use grep
grep -r "ZKProof" .

# ✅ Use rg instead for TypeScript/Compact code
rg "ZKProof"

# Search for specific file types
rg --type ts "generateProof"
rg --type js "walletConnect"
rg "contract" -g "*.compact"

# Search for Compact contract functions
rg "function.*verify.*proof" -g "*.compact"

# Search for TypeScript interfaces and types
rg "interface.*Consent" --type ts

# Find environment variables
rg "process\.env\." --type ts

# Search for specific imports
rg "from.*midnight" --type ts
```

**File Type Patterns for Tracebase:**

```bash
# TypeScript application code
rg "pattern" --type ts

# React components
rg "pattern" -g "*.tsx"

# Compact smart contracts
rg "pattern" -g "*.compact"

# Configuration files
rg "pattern" -g "*.json" -g "*.env*"

# Test files
rg "pattern" -g "*test*" -g "*spec*"
```

## 🚀 Hackathon Development Workflow

```
main (protected) ←── PR ←── feature/zk-proof-generation
    ↓
    └─── contracts/consent-anchor
    └─── feature/wallet-integration
    └─── fix/ipfs-upload
```

### Hackathon Daily Workflow:

1. **Start each feature branch from main**

   ```bash
   git checkout main && git pull origin main
   git checkout -b feature/zk-proof-generation
   ```

2. **Make focused changes with tests**

   - Implement feature according to PRD requirements
   - Add comprehensive tests for ZK circuits
   - Update documentation if needed

3. **Commit frequently with descriptive messages**

   ```bash
   git add -A
   git commit -m "feat(consent): implement merkle tree for batch verification"
   ```

4. **Push and create PR quickly**

   ```bash
   git push origin feature/zk-proof-generation
   # Create PR via GitHub UI with checklist from PRD
   ```

5. **Fast review and merge for hackathon pace**
   - Quick code review focusing on security and functionality
   - Merge to main once basic tests pass
   - Deploy to testnet immediately for integration testing

### Compact Contract Deployment Workflow:

```bash
# 1. Compile contracts
compactc compile contracts/consent-anchor/src/consent_anchor.compact

# 2. Test locally
npm test -- --testPathPattern=contracts

# 3. Deploy to testnet
cd contracts && npm run deploy:testnet

# 4. Verify deployment
npm run verify:testnet -- --contract-address <address>

# 5. Update frontend with new contract address
git checkout -b contracts/update-addresses
# Update contract addresses in config
git commit -m "contracts: update deployed addresses for testnet"
```

## 🛠️ Compact Compiler Tools

### Available Compact Tools (v0.25.0)

Located in `/Users/amogh/Projects/midnight_hackathon/compactc_v0.25.0_aarch64-darwin/`:

```bash
# Main compiler
compactc - Compact language compiler for ZK circuits

# Supporting tools
compactc.bin - Core compiler binary
fixup-compact - Code formatting and fix utility
format-compact - Automatic code formatting
zkir - Zero-knowledge intermediate representation tool
```

### Compact Compilation Pipeline

```bash
# 1. Format Compact code
format-compact contracts/consent-anchor/src/

# 2. Compile to circuits
compactc compile contracts/consent-anchor/src/consent_anchor.compact \
  --output contracts/consent-anchor/build/ \
  --optimize

# 3. Generate TypeScript bindings
compactc generate-bindings \
  --input contracts/consent-anchor/build/consent_anchor.json \
  --output apps/backend/src/contracts/

# 4. Verify circuit constraints
zkir analyze contracts/consent-anchor/build/consent_anchor.zkir
```

### Compact Development Best Practices

```typescript
// consent_anchor.compact
contract ConsentAnchor {
    // Use descriptive names for public inputs
    public function verify_consent_proof(
        consent_hash: Hash,
        merkle_root: Hash,
        merkle_proof: MerkleProof
    ) -> Bool {
        // Reason: Minimize circuit constraints by using efficient operations
        let verified = verify_merkle_proof(consent_hash, merkle_root, merkle_proof);

        // Verify consent is part of the anchored batch
        assert(verified);

        // Record verification event
        emit ConsentVerified {
            consent_hash: consent_hash,
            merkle_root: merkle_root,
            verified_at: now()
        };

        return true;
    }

    // Private helper functions reduce code duplication
    private function verify_merkle_proof(
        leaf: Hash,
        root: Hash,
        proof: MerkleProof
    ) -> Bool {
        // Implement Merkle path verification
        let computed_root = compute_root_from_proof(leaf, proof);
        return computed_root == root;
    }
}
```

### Integration with TypeScript

```typescript
// Generated bindings usage
import { ConsentAnchor } from "./contracts/ConsentAnchor";
import { MidnightProvider } from "@midnight-ntwrk/midnight-js-sdk";

export class ContractService {
  private contract: ConsentAnchor;

  constructor(provider: MidnightProvider) {
    this.contract = new ConsentAnchor(provider, config.CONSENT_ANCHOR_ADDRESS);
  }

  async verifyConsentProof(
    consentHash: string,
    merkleRoot: string,
    merkleProof: MerkleProof
  ): Promise<boolean> {
    try {
      const tx = await this.contract.verify_consent_proof(
        consentHash,
        merkleRoot,
        merkleProof
      );

      await tx.wait();
      return true;
    } catch (error) {
      logger.error("On-chain consent verification failed", {
        error: error.message,
        consentHash,
        merkleRoot: merkleRoot.slice(0, 10) + "...",
      });
      return false;
    }
  }
}
```

---

## 📋 Quick Reference Checklist

### Before Starting Development

- [ ] Compact compiler (`compactc`) is in PATH and working
- [ ] Node.js environment is set up with all dependencies
- [ ] Environment variables are configured (see PRD section 14)
- [ ] Lace wallet is installed and connected to Midnight testnet
- [ ] IPFS gateway credentials are configured
- [ ] Database is running (PostgreSQL + Redis)

### Before Each Commit

- [ ] TypeScript compiles without errors (`npx tsc --noEmit`)
- [ ] All tests pass (`npm test`)
- [ ] Code is formatted (`npx prettier --write "**/*.{ts,tsx}"`)
- [ ] No user identifiers in logs or console output
- [ ] Compact contracts compile successfully
- [ ] Security review for crypto operations

### Before Demo/Deployment

- [ ] All ZK circuits tested with valid/invalid inputs
- [ ] Smart contracts deployed to Midnight testnet
- [ ] Frontend connects to deployed contracts
- [ ] IPFS uploads working with encryption
- [ ] Wallet authentication flow complete
- [ ] Error boundaries handle edge cases
- [ ] Performance acceptable for demo (<10s proof generation)

---

_This document is the definitive guide for GitHub Copilot when working on Tracebase. Update it as the project evolves and new patterns emerge during the hackathon._
