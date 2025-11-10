# Supabase Setup - Manual Steps Required

## Summary

due to python 3.13 compatibility issues with psycopg2-binary, we need to execute the database schema manually through the supabase dashboard. this is actually the simplest and most reliable method.

## what you need to do

### step 1: open supabase sql editor

go to: https://supabase.com/dashboard/project/bepxovow/sql/new

### step 2: copy the schema sql

the complete schema is located in `/Users/IshrithG/tracebase/backend/db/schema.sql`

i'll also create a streamlined version below that you can copy-paste directly.

### step 3: execute the sql

1. paste the sql into the supabase sql editor
2. click the "run" button (or press cmd+enter)
3. wait for completion (should take 2-3 seconds)
4. you should see a success message

### step 4: verify setup

after running the sql, verify the tables were created:

1. in supabase dashboard, go to "table editor"
2. you should see 4 tables:
   - companies
   - consent_policies
   - consent_events
   - api_keys

## streamlined schema sql

here's the complete schema ready to copy-paste:

```sql
-- enable uuid extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- companies table
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    logo_url TEXT,
    domain VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- consent policies table with multi-regulation support
CREATE TABLE IF NOT EXISTS consent_policies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    version VARCHAR(50) NOT NULL DEFAULT 'v1.0',
    available_purposes TEXT[] NOT NULL,
    available_data_types TEXT[] NOT NULL,
    retention_periods TEXT[] NOT NULL,
    
    -- multi-regulation fields
    regulation_type VARCHAR(50) DEFAULT 'UNSPECIFIED',
    jurisdictions TEXT[] DEFAULT ARRAY[]::TEXT[],
    legal_basis VARCHAR(100),
    privacy_contact VARCHAR(255),
    
    -- regulation-specific metadata (stored as JSONB)
    gdpr_metadata JSONB,
    ccpa_metadata JSONB,
    lgpd_metadata JSONB,
    pipeda_metadata JSONB,
    
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- consent events table (main table for blockchain anchoring)
CREATE TABLE IF NOT EXISTS consent_events (
    consent_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id VARCHAR(255) NOT NULL,
    user_id_hash VARCHAR(64) NOT NULL,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    policy_id UUID REFERENCES consent_policies(id),
    policy_version VARCHAR(50) NOT NULL,
    purposes TEXT[] NOT NULL,
    data_types TEXT[] NOT NULL,
    retention_period VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending_anchor',
    proof_hash VARCHAR(64) NOT NULL,
    blockchain_tx_id TEXT,
    merkle_proof TEXT[],
    merkle_root TEXT,
    block_number BIGINT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    anchored_at TIMESTAMPTZ,
    revoked BOOLEAN DEFAULT false,
    revoked_at TIMESTAMPTZ,
    revocation_reason TEXT,
    expires_at TIMESTAMPTZ,
    metadata JSONB
);

-- api keys table
CREATE TABLE IF NOT EXISTS api_keys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    key_prefix VARCHAR(20) NOT NULL,
    key_hash VARCHAR(255) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('publishable', 'secret')),
    environment VARCHAR(20) NOT NULL CHECK (environment IN ('test', 'live')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_used_at TIMESTAMPTZ,
    revoked BOOLEAN DEFAULT false,
    revoked_at TIMESTAMPTZ
);

-- create indexes for performance
CREATE INDEX IF NOT EXISTS idx_consent_events_user_id_hash ON consent_events(user_id_hash);
CREATE INDEX IF NOT EXISTS idx_consent_events_company_id ON consent_events(company_id);
CREATE INDEX IF NOT EXISTS idx_consent_events_policy_id ON consent_events(policy_id);
CREATE INDEX IF NOT EXISTS idx_consent_events_status ON consent_events(status);
CREATE INDEX IF NOT EXISTS idx_consent_events_created_at ON consent_events(created_at);
CREATE INDEX IF NOT EXISTS idx_consent_events_blockchain_tx_id ON consent_events(blockchain_tx_id);
CREATE INDEX IF NOT EXISTS idx_consent_events_merkle_root ON consent_events(merkle_root);

CREATE INDEX IF NOT EXISTS idx_consent_policies_company_id ON consent_policies(company_id);
CREATE INDEX IF NOT EXISTS idx_consent_policies_regulation_type ON consent_policies(regulation_type);
CREATE INDEX IF NOT EXISTS idx_api_keys_company_id ON api_keys(company_id);

-- enable row level security
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- create policies for anon access (needed for api)
CREATE POLICY "allow anon insert on consent_events" ON consent_events
    FOR INSERT TO anon
    WITH CHECK (true);

CREATE POLICY "allow anon read on consent_events" ON consent_events
    FOR SELECT TO anon
    USING (true);

CREATE POLICY "allow anon update on consent_events" ON consent_events
    FOR UPDATE TO anon
    USING (true);

CREATE POLICY "allow anon read on consent_policies" ON consent_policies
    FOR SELECT TO anon
    USING (true);

CREATE POLICY "allow anon read on companies" ON companies
    FOR SELECT TO anon
    USING (true);

-- insert test data
INSERT INTO companies (id, name, contact_email) 
VALUES (
    '550e8400-e29b-41d4-a716-446655440000',
    'test company',
    'test@tracebase.io'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO consent_policies (
    id, 
    company_id, 
    name, 
    description, 
    version, 
    available_purposes, 
    available_data_types, 
    retention_periods,
    regulation_type,
    is_active
)
VALUES (
    '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
    '550e8400-e29b-41d4-a716-446655440000',
    'default test policy',
    'test policy for blockchain integration testing',
    'v1.0',
    ARRAY['ml_training', 'analytics', 'product_improvement'],
    ARRAY['chat_messages', 'user_profile', 'usage_data'],
    ARRAY['1_year', '2_years', '5_years'],
    'UNSPECIFIED',
    true
) ON CONFLICT (id) DO NOTHING;
```

## what i've done automatically

1. ✅ added psycopg2-binary to requirements.txt (attempted install but python 3.13 incompatible)
2. ✅ created this guide with the complete sql schema
3. ✅ created alternative setup script (backup method)

## next steps after you complete the manual setup

once you've executed the sql in supabase dashboard, let me know and i'll:

1. update the backend .env file with your actual supabase credentials
2. verify the tables were created correctly
3. run all the tests
4. fix any remaining github issues
5. commit all changes

## alternative methods (if preferred)

### method 1: use psql command line

if you have postgresql client installed:

```bash
# get your database url from supabase dashboard:
# project settings → database → connection string (URI mode)

psql "postgresql://postgres.bepxovowzxeizpavqnvd:[YOUR_PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres" < backend/db/schema.sql
```

### method 2: use supabase cli

```bash
# install supabase cli
brew install supabase/tap/supabase

# login
supabase login

# link project
supabase link --project-ref bepxovow

# run migrations
supabase db push
```

## troubleshooting

if you see any errors when running the sql:

1. **"extension already exists"** - this is fine, just means uuid extension was already enabled
2. **"table already exists"** - this is fine if you've run this before
3. **"permission denied"** - make sure you're using the service role key, not the anon key
4. **foreign key violations** - make sure you're running the complete sql in order

## verification

after running the sql, check:

1. tables exist: companies, consent_policies, consent_events, api_keys
2. test company exists with id: 550e8400-e29b-41d4-a716-446655440000
3. test policy exists with id: 6ba7b810-9dad-11d1-80b4-00c04fd430c8

you can verify by running this query in the sql editor:

```sql
SELECT 'companies' as table_name, COUNT(*) as rows FROM companies
UNION ALL
SELECT 'consent_policies', COUNT(*) FROM consent_policies
UNION ALL
SELECT 'consent_events', COUNT(*) FROM consent_events
UNION ALL
SELECT 'api_keys', COUNT(*) FROM api_keys;
```

expected output:
- companies: 1 row
- consent_policies: 1 row  
- consent_events: 0 rows (initially)
- api_keys: 0 rows (initially)
