-- Tracebase Database Schema for Supabase
-- Blockchain-verified consent management with multi-regulation support

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Companies table
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    logo_url TEXT,
    domain VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Consent policies table with multi-regulation support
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

-- Consent events table (main table for blockchain anchoring)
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

-- API keys table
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

-- Create indexes for performance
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

-- Enable Row Level Security
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- Create policies for authenticated access
CREATE POLICY "allow authenticated users full access to companies" ON companies
    FOR ALL TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "allow authenticated users full access to consent_policies" ON consent_policies
    FOR ALL TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "allow authenticated users full access to consent_events" ON consent_events
    FOR ALL TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "allow authenticated users full access to api_keys" ON api_keys
    FOR ALL TO authenticated
    USING (true)
    WITH CHECK (true);

-- Create policies for anon access (needed for SDK)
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

-- Insert default test company
INSERT INTO companies (id, name, contact_email) 
VALUES (
    '550e8400-e29b-41d4-a716-446655440000',
    'Test Company',
    'test@tracebase.io'
) ON CONFLICT (id) DO NOTHING;

-- Insert default test policy with multi-regulation support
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
    jurisdictions,
    is_active
)
VALUES (
    '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
    '550e8400-e29b-41d4-a716-446655440000',
    'Default Test Policy',
    'Test policy for blockchain integration testing with multi-regulation support',
    'v1.0',
    ARRAY['ml_training', 'analytics', 'product_improvement'],
    ARRAY['chat_messages', 'user_profile', 'usage_data'],
    ARRAY['1_year', '2_years', '5_years'],
    'UNSPECIFIED',
    ARRAY['US', 'EU'],
    true
) ON CONFLICT (id) DO NOTHING;

-- Waitlist table for beta signups
CREATE TABLE IF NOT EXISTS waitlist (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_waitlist_email ON waitlist(email);

-- Allow anon users to insert into waitlist (public signup)
CREATE POLICY "allow anon insert on waitlist" ON waitlist
    FOR INSERT TO anon
    WITH CHECK (true);

CREATE POLICY "allow anon read on waitlist" ON waitlist
    FOR SELECT TO anon
    USING (true);

ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '=================================================';
    RAISE NOTICE 'Tracebase schema created successfully!';
    RAISE NOTICE '=================================================';
    RAISE NOTICE 'Tables created:';
    RAISE NOTICE '  - companies';
    RAISE NOTICE '  - consent_policies (with multi-regulation support)';
    RAISE NOTICE '  - consent_events (with blockchain anchoring)';
    RAISE NOTICE '  - api_keys';
    RAISE NOTICE '  - waitlist';
    RAISE NOTICE '';
    RAISE NOTICE 'Default test data inserted:';
    RAISE NOTICE '  - Test Company ID: 550e8400-e29b-41d4-a716-446655440000';
    RAISE NOTICE '  - Default Policy ID: 6ba7b810-9dad-11d1-80b4-00c04fd430c8';
    RAISE NOTICE '';
    RAISE NOTICE 'Row Level Security enabled with policies for:';
    RAISE NOTICE '  - authenticated users (full access)';
    RAISE NOTICE '  - anon users (SDK access)';
    RAISE NOTICE '=================================================';
END $$;
