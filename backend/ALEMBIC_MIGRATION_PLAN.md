# Alembic Migration Implementation Plan

## Overview

This document outlines a comprehensive plan to implement Alembic database migrations for the Tracebase backend. The migrations will create the core database schema required for consent management, policy tracking, and blockchain integration.

**References:**
- PRD.md: FR-55 to FR-58 (Database Schema)
- TASKLIST.md: Task 2.1.1 (Database Migrations)

**Estimated Time:** 4-5 hours

---

## Phase 1: Alembic Setup and Configuration (30 minutes)

### 1.1 Initialize Alembic
```bash
cd backend
alembic init alembic
```

### 1.2 Configure alembic.ini
Update the `sqlalchemy.url` setting:
```ini
# Use environment variable for database URL
sqlalchemy.url = postgresql://%(DB_USER)s:%(DB_PASSWORD)s@%(DB_HOST)s:%(DB_PORT)s/%(DB_NAME)s
```

### 1.3 Update env.py
Modify `alembic/env.py` to:
- Load environment variables from `.env`
- Import SQLAlchemy models
- Configure target_metadata for autogeneration

```python
from dotenv import load_dotenv
import os

load_dotenv()

# Import all models here for autogeneration
from app.models import consent, policy, company, api_key

# Set target metadata
target_metadata = Base.metadata
```

---

## Phase 2: Create Migration Scripts (2-3 hours)

### Migration Order
1. `001_create_companies_table.py`
2. `002_create_api_keys_table.py`
3. `003_create_policies_table.py`
4. `004_create_consent_events_table.py`

### 2.1 Migration 001: Companies Table

**Command:**
```bash
alembic revision -m "create_companies_table"
```

**Schema (from PRD FR-55):**
```sql
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Migration Code:**
```python
def upgrade():
    op.create_table(
        'companies',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('name', sa.Text(), nullable=False),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True), server_default=sa.text('NOW()')),
        sa.Column('updated_at', sa.TIMESTAMP(timezone=True), server_default=sa.text('NOW()'))
    )

def downgrade():
    op.drop_table('companies')
```

### 2.2 Migration 002: API Keys Table

**Command:**
```bash
alembic revision -m "create_api_keys_table"
```

**Schema (from PRD FR-56):**
```sql
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    key_hash TEXT NOT NULL,
    name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_used_at TIMESTAMP WITH TIME ZONE
);
```

**Migration Code:**
```python
def upgrade():
    op.create_table(
        'api_keys',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('company_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('key_hash', sa.Text(), nullable=False),
        sa.Column('name', sa.Text()),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True), server_default=sa.text('NOW()')),
        sa.Column('last_used_at', sa.TIMESTAMP(timezone=True)),
        sa.ForeignKeyConstraint(['company_id'], ['companies.id'], ondelete='CASCADE')
    )

def downgrade():
    op.drop_table('api_keys')
```

### 2.3 Migration 003: Policies Table

**Command:**
```bash
alembic revision -m "create_policies_table"
```

**Schema (from PRD FR-57):**
```sql
CREATE TABLE policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    purposes TEXT[] NOT NULL,
    data_types TEXT[] NOT NULL,
    retention_period TEXT,
    sharing_info TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE
);
```

**Migration Code:**
```python
def upgrade():
    op.create_table(
        'policies',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('company_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('version', sa.Integer(), nullable=False),
        sa.Column('purposes', postgresql.ARRAY(sa.Text()), nullable=False),
        sa.Column('data_types', postgresql.ARRAY(sa.Text()), nullable=False),
        sa.Column('retention_period', sa.Text()),
        sa.Column('sharing_info', sa.Text()),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True), server_default=sa.text('NOW()')),
        sa.Column('is_active', sa.Boolean(), server_default=sa.text('TRUE')),
        sa.ForeignKeyConstraint(['company_id'], ['companies.id'], ondelete='CASCADE')
    )

def downgrade():
    op.drop_table('policies')
```

### 2.4 Migration 004: Consent Events Table

**Command:**
```bash
alembic revision -m "create_consent_events_table"
```

**Schema (from PRD FR-58):**
```sql
CREATE TABLE consent_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    policy_id UUID NOT NULL REFERENCES policies(id),
    action TEXT NOT NULL CHECK (action IN ('granted', 'revoked', 'data_deleted')),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB,
    blockchain_tx_hash TEXT,
    merkle_root TEXT,
    merkle_proof JSONB,
    batch_id UUID
);

CREATE INDEX idx_consent_user_company ON consent_events(user_id, company_id);
CREATE INDEX idx_consent_company ON consent_events(company_id);
CREATE INDEX idx_consent_timestamp ON consent_events(timestamp);
CREATE INDEX idx_consent_batch ON consent_events(batch_id) WHERE batch_id IS NOT NULL;
```

**Migration Code:**
```python
def upgrade():
    op.create_table(
        'consent_events',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('user_id', sa.Text(), nullable=False),
        sa.Column('company_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('policy_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('action', sa.Text(), nullable=False),
        sa.Column('timestamp', sa.TIMESTAMP(timezone=True), server_default=sa.text('NOW()')),
        sa.Column('metadata', postgresql.JSONB()),
        sa.Column('blockchain_tx_hash', sa.Text()),
        sa.Column('merkle_root', sa.Text()),
        sa.Column('merkle_proof', postgresql.JSONB()),
        sa.Column('batch_id', postgresql.UUID(as_uuid=True)),
        sa.CheckConstraint("action IN ('granted', 'revoked', 'data_deleted')", name='consent_action_check'),
        sa.ForeignKeyConstraint(['company_id'], ['companies.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['policy_id'], ['policies.id'])
    )

    # Create indexes
    op.create_index('idx_consent_user_company', 'consent_events', ['user_id', 'company_id'])
    op.create_index('idx_consent_company', 'consent_events', ['company_id'])
    op.create_index('idx_consent_timestamp', 'consent_events', ['timestamp'])
    op.create_index('idx_consent_batch', 'consent_events', ['batch_id'],
                    postgresql_where=sa.text('batch_id IS NOT NULL'))

def downgrade():
    op.drop_index('idx_consent_batch', table_name='consent_events')
    op.drop_index('idx_consent_timestamp', table_name='consent_events')
    op.drop_index('idx_consent_company', table_name='consent_events')
    op.drop_index('idx_consent_user_company', table_name='consent_events')
    op.drop_table('consent_events')
```

---

## Phase 3: Environment Configuration (15 minutes)

### 3.1 Update .env.example
Add database configuration variables:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=tracebase
DB_USER=postgres
DB_PASSWORD=your_password

# Supabase (alternative)
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
DATABASE_URL=postgresql://user:pass@host:port/dbname
```

### 3.2 Update .env
Copy from .env.example and fill in actual values.

---

## Phase 4: Testing and Verification (1 hour)

### 4.1 Run Migrations
```bash
# Apply all migrations
alembic upgrade head

# Verify current revision
alembic current

# Check migration history
alembic history --verbose
```

### 4.2 Verify Schema
```sql
-- Connect to database and verify tables
\dt

-- Verify companies table
\d companies

-- Verify api_keys table
\d api_keys

-- Verify policies table
\d policies

-- Verify consent_events table
\d consent_events

-- Verify indexes
\di
```

### 4.3 Test Rollback
```bash
# Rollback one migration
alembic downgrade -1

# Verify tables removed
# Re-apply migration
alembic upgrade head
```

### 4.4 Test Data Insertion
```python
# Create test script: test_migrations.py
from app.db.database import get_supabase

supabase = get_supabase()

# Test company creation
company = supabase.table('companies').insert({
    'name': 'Test Company'
}).execute()

# Test policy creation
policy = supabase.table('policies').insert({
    'company_id': company.data[0]['id'],
    'version': 1,
    'purposes': ['AI training'],
    'data_types': ['text', 'images']
}).execute()

# Test consent event creation
consent = supabase.table('consent_events').insert({
    'user_id': 'test_user_123',
    'company_id': company.data[0]['id'],
    'policy_id': policy.data[0]['id'],
    'action': 'granted'
}).execute()

print("All tests passed!")
```

---

## Phase 5: Integration with Application (30 minutes)

### 5.1 Update Database Service
Ensure `app/db/database.py` properly initializes database connection.

### 5.2 Update Models
Verify that Pydantic models in `app/models/` match the database schema.

### 5.3 Update Service Layer
Ensure services (`consent_service.py`, `policy_service.py`) use correct table names and column names.

### 5.4 Run Application Tests
```bash
cd backend
pytest tests/ -v
```

---

## Phase 6: Documentation (30 minutes)

### 6.1 Update README.md
Add migration instructions:
```markdown
### Database Setup

1. Set up environment variables in `.env`
2. Run migrations:
   ```bash
   cd backend
   alembic upgrade head
   ```
3. Verify migration status:
   ```bash
   alembic current
   ```
```

### 6.2 Create Migration Guide
Document in `docs/backend/migrations.md`:
- How to create new migrations
- How to run migrations
- How to rollback migrations
- Common issues and solutions

### 6.3 Add Comments to Migration Files
Ensure each migration has clear comments explaining:
- What it creates/modifies
- Dependencies on other migrations
- Any special considerations

---

## Phase 7: CI/CD Integration (30 minutes)

### 7.1 Add Migration Step to CI/CD
Update `.github/workflows/backend-tests.yml`:
```yaml
- name: Run database migrations
  run: |
    cd backend
    alembic upgrade head
  env:
    DATABASE_URL: ${{ secrets.TEST_DATABASE_URL }}
```

### 7.2 Create Migration Check
Add pre-commit hook to verify migrations are up to date:
```bash
#!/bin/bash
# .git/hooks/pre-commit
cd backend
if ! alembic check; then
    echo "Database migrations are not up to date!"
    echo "Run: alembic upgrade head"
    exit 1
fi
```

---

## Success Criteria

- [ ] All 4 migrations created and tested
- [ ] Migrations run successfully on fresh database
- [ ] Rollback works for all migrations
- [ ] Schema matches PRD specifications (FR-55 to FR-58)
- [ ] All indexes created and verified
- [ ] Foreign key constraints work correctly
- [ ] Test data can be inserted successfully
- [ ] Application tests pass with new schema
- [ ] Documentation updated
- [ ] CI/CD pipeline includes migration step

---

## Troubleshooting

### Issue: "Target database is not up to date"
**Solution:** Run `alembic upgrade head`

### Issue: "Multiple heads in alembic history"
**Solution:** Merge revisions with `alembic merge`

### Issue: "Foreign key constraint violation"
**Solution:** Ensure migrations run in correct order (companies → api_keys, policies → consent_events)

### Issue: "PostgreSQL extension not available"
**Solution:** Ensure `gen_random_uuid()` is available. May need to enable `pgcrypto` extension:
```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
```

---

## Timeline Estimate

| Phase | Duration | Dependencies |
|-------|----------|--------------|
| Phase 1: Setup | 30 min | None |
| Phase 2: Migrations | 2-3 hours | Phase 1 |
| Phase 3: Environment | 15 min | Phase 1 |
| Phase 4: Testing | 1 hour | Phases 2-3 |
| Phase 5: Integration | 30 min | Phase 4 |
| Phase 6: Documentation | 30 min | Phase 5 |
| Phase 7: CI/CD | 30 min | Phase 6 |
| **Total** | **4-5 hours** | - |

---

## Next Steps After Completion

1. Run full integration test suite
2. Deploy to staging environment
3. Verify migrations work on Supabase
4. Update monitoring to track migration status
5. Train team on migration workflow
6. Consider implementing database seeding for development
