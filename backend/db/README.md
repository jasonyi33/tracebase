# tracebase database setup

complete guide for setting up your supabase database for tracebase.

## quick start

### option 1: automated setup (recommended)

```bash
# install requirements
pip install psycopg2-binary python-dotenv

# run setup script (it will prompt for database url)
python backend/scripts/setup_supabase.py --execute

# verify setup
python backend/scripts/verify_supabase.py
```

### option 2: manual setup via supabase dashboard

1. go to your supabase project: https://supabase.com/dashboard/project/bepxovow...
2. click on "sql editor" in the sidebar
3. click "new query"
4. copy contents of `backend/db/schema.sql`
5. paste and click "run"
6. verify tables were created in "table editor"

## getting your database credentials

### supabase project url and api keys

1. go to: https://supabase.com/dashboard/project/YOUR_PROJECT_ID/settings/api
2. copy:
   - **project url**: `https://YOUR_PROJECT.supabase.co`
   - **anon key**: public key for frontend/sdk
   - **service role key**: secret key for backend (never commit!)

### database connection string

1. go to: https://supabase.com/dashboard/project/YOUR_PROJECT_ID/settings/database
2. under "connection pooling", copy the "connection string" (uri format)
3. format: `postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres`
4. replace `[PASSWORD]` with your actual database password

### update your .env file

```bash
# copy sample environment file
cp backend/sample.env backend/.env

# edit backend/.env with your credentials
SUPABASE_URL=https://yubtlfhoiaveyhfrvsfy.supabase.co
SUPABASE_KEY=your_anon_key_here
SUPABASE_SERVICE_KEY=your_service_role_key_here
DATABASE_URL=postgresql://postgres.yubtlfhoiaveyhfrvsfy:your_password@aws-0-us-west-1.pooler.supabase.com:5432/postgres
```

## database schema

### tables created

1. **companies** - company/organization records

   - stores company info, contact email, logo
   - referenced by all other tables

2. **consent_policies** - consent policies with multi-regulation support

   - defines what users can consent to
   - includes regulation-specific fields (gdpr, ccpa, lgpd, pipeda)
   - stores metadata as jsonb for flexibility

3. **consent_events** - consent records with blockchain anchoring

   - stores user consent events
   - includes blockchain transaction ids and merkle proofs
   - supports batch anchoring for efficiency

4. **api_keys** - api key management
   - stores hashed api keys
   - supports test/live environments
   - tracks usage and revocation

### multi-regulation support

the schema includes fields for compliance with multiple data protection regulations:

- **gdpr** (europe): legal basis, dpo contact, cross-border transfers
- **ccpa/cpra** (california): do not sell links, opt-out processes
- **lgpd** (brazil): dpo email, lawful basis, security measures
- **pipeda** (canada): consent type, privacy officer, access processes

each policy can specify its `regulation_type` and store regulation-specific metadata in jsonb fields.

### blockchain integration

consent events support blockchain anchoring with:

- **proof_hash**: hash of consent data
- **blockchain_tx_id**: transaction id on blockchain
- **merkle_root**: root hash for batch anchoring
- **merkle_proof**: proof path for verification
- **block_number**: block where transaction was mined

## row level security

the schema enables postgres row level security (rls) with policies for:

- **authenticated users**: full access to all tables
- **anon users**: limited access for sdk operations
  - can insert consent events
  - can read consent events and policies
  - cannot modify api keys or companies

## verification

### verify tables exist

```bash
python backend/scripts/verify_supabase.py
```

this checks:

- all 4 tables exist
- all required columns present
- indexes created
- rls policies enabled
- test data inserted

### verify specific table

```bash
python backend/scripts/verify_supabase.py --table consent_events
```

### verify from backend

```bash
cd backend
python -c "from app.db.database import db; print(db.get_companies())"
```

## troubleshooting

### connection refused

- verify your ip address is allowed in supabase
- go to: project settings → database → connection pooling
- add your ip or enable "allow all" (not recommended for production)

### tables not created

- check sql editor output for errors
- verify uuid extension is enabled: `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`
- try manual setup via supabase dashboard

### permission denied

- verify you're using the service role key for backend operations
- anon key has limited permissions by rls policies

### migrations conflict

if you have existing alembic migrations:

```bash
# mark current state as up to date
cd backend
alembic stamp head

# or create a new migration from schema
alembic revision --autogenerate -m "add supabase schema"
```

## test data

the schema automatically inserts test data:

- **test company**:

  - id: `550e8400-e29b-41d4-a716-446655440000`
  - name: test company
  - email: test@tracebase.io

- **test policy**:
  - id: `6ba7b810-9dad-11d1-80b4-00c04fd430c8`
  - name: default test policy
  - supports: ml_training, analytics, product_improvement
  - regulation: unspecified (works for all)

you can use these ids in your backend tests and sdk examples.

## next steps

1. update your backend/.env with supabase credentials
2. run backend tests: `cd backend && pytest tests/`
3. start backend server: `cd backend && uvicorn main:app --reload`
4. test sdk integration with your supabase instance

## additional resources

- [supabase documentation](https://supabase.com/docs)
- [postgres row level security](https://supabase.com/docs/guides/auth/row-level-security)
- [connection pooling](https://supabase.com/docs/guides/database/connecting-to-postgres#connection-pooler)
- [tracebase deployment guide](../../docs/archive/DEPLOYMENT.md)
