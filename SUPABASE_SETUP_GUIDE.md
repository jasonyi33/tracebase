# supabase setup instructions

## what i've done

i've created everything needed for automated supabase database setup:

✅ **backend/db/schema.sql** - complete database schema with:

- companies, consent_policies, consent_events, api_keys tables
- multi-regulation support (gdpr, ccpa, lgpd, pipeda)
- blockchain anchoring fields (merkle_root, merkle_proof, block_number)
- row level security policies
- indexes for performance
- test data

✅ **backend/scripts/setup_supabase.py** - automated setup script

- connects to postgres and executes schema
- interactive or command-line mode
- dry-run option to preview sql
- verification of tables after creation

✅ **backend/scripts/verify_supabase.py** - verification script

- checks all tables exist
- validates all columns present
- verifies indexes created
- confirms rls policies enabled
- checks test data inserted

✅ **backend/db/README.md** - comprehensive database guide

- quick start instructions
- troubleshooting guide
- schema explanation

✅ **updated documentation**:

- backend/sample.env - supabase configuration examples
- docs/DEPLOYMENT.md - railway deployment with supabase

✅ **committed changes**:

- commit 1: feat: add supabase schema and automated setup scripts
- commit 2: docs: update configuration and deployment docs for supabase

---

## manual steps you need to do

### step 1: get your supabase credentials

1. go to: https://supabase.com/dashboard/project/bepxovow
2. click "project settings" (gear icon in sidebar)
3. go to "api" tab
4. copy these values:

   - **project url**: `https://bepxovowzxeizpavqnvd.supabase.co` (probably)
   - **anon key**: looks like `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
   - **service role key**: looks like `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (keep secret!)

5. go to "database" tab
6. under "connection string" → "uri", copy the connection string
7. format: `postgresql://postgres.bepxovowzxeizpavqnvd:[YOUR_PASSWORD]@aws-0-us-west-1.pooler.supabase.com:5432/postgres`
8. you'll need your database password (set when creating the project)

### step 2: option a - automated setup (recommended)

run the setup script:

```bash
# install requirements (if not already installed)
pip install psycopg2-binary python-dotenv

# run setup script - it will prompt for database url
cd /Users/IshrithG/tracebase
python backend/scripts/setup_supabase.py --execute

# when prompted, paste your database url from step 1
# example: postgresql://postgres.bepxovowzxeizpavqnvd:YOUR_PASSWORD@aws-0-us-west-1.pooler.supabase.com:5432/postgres

# verify everything worked
python backend/scripts/verify_supabase.py
```

the script will:

- connect to your database
- create all 4 tables
- add indexes
- set up row level security
- insert test data
- verify everything

### step 2: option b - manual setup via dashboard

if you prefer using the supabase ui:

1. go to: https://supabase.com/dashboard/project/bepxovow/sql/new
2. click "sql editor" in sidebar
3. click "new query"
4. open the file: `/Users/IshrithG/tracebase/backend/db/schema.sql`
5. copy the entire contents
6. paste into the sql editor
7. click "run" (or press cmd+enter)
8. check for success message in output
9. go to "table editor" to verify tables were created

### step 3: update your local .env file

```bash
# copy sample env
cd /Users/IshrithG/tracebase/backend
cp sample.env .env

# edit .env with your credentials from step 1
# replace these with your actual values:
SUPABASE_URL=https://bepxovowzxeizpavqnvd.supabase.co
SUPABASE_KEY=your_anon_key_here
SUPABASE_SERVICE_KEY=your_service_role_key_here
DATABASE_URL=postgresql://postgres.bepxovowzxeizpavqnvd:YOUR_PASSWORD@aws-0-us-west-1.pooler.supabase.com:5432/postgres
```

### step 4: test the connection

```bash
# run backend tests
cd /Users/IshrithG/tracebase/backend
pytest tests/

# start backend server
uvicorn main:app --reload

# server should start without errors
# check logs for successful database connection
```

---

## verifying setup

### expected tables

you should see 4 tables in your supabase table editor:

1. **companies** - should have 1 test row

   - id: 550e8400-e29b-41d4-a716-446655440000
   - name: test company

2. **consent_policies** - should have 1 test row

   - id: 6ba7b810-9dad-11d1-80b4-00c04fd430c8
   - name: default test policy
   - regulation_type: unspecified

3. **consent_events** - should be empty initially

   - will fill up as users give consent

4. **api_keys** - should be empty initially
   - you'll create api keys through the dashboard

### run verification script

```bash
python backend/scripts/verify_supabase.py --url $DATABASE_URL
```

should output:

```
✓ companies exists (1 rows)
✓ consent_policies exists (1 rows)
✓ consent_events exists (0 rows)
✓ api_keys exists (0 rows)
✓ all tables have expected columns
✓ all indexes created
✓ all rls policies enabled
✓ test data present
```

---

## sharing credentials with collaborators

### option 1: invite to supabase project (recommended)

1. go to: https://supabase.com/dashboard
2. click on your organization name (top left)
3. go to "team settings" or "members"
4. click "invite member"
5. enter their email and choose role (developer recommended)
6. they'll get access to the project

### option 2: share credentials securely

if you need to share credentials temporarily:

1. create a secure document (google docs, notion, 1password)
2. share:
   - supabase project url
   - anon key (safe to share)
   - database url (optional)
3. **never share**:
   - service role key (keep this secret!)
   - database password in plain text

---

## troubleshooting

### "connection refused" error

- check your ip is allowed in supabase
- go to: project settings → database → connection pooling
- add your ip address or use vpn

### "schema already exists" error

- tables already exist, you're good!
- run verify script to check: `python backend/scripts/verify_supabase.py`

### "permission denied" error

- verify you're using the correct database password
- check the connection string format is correct
- make sure you're using the service role key (not anon key) for backend

### psycopg2 not installed

```bash
pip install psycopg2-binary python-dotenv
```

---

## what's next

1. ✅ supabase database setup
2. update github issue #24 (production deployment checklist)
3. test backend with real supabase connection
4. deploy to railway
5. test e2e flow with production database

---

## files created/modified

- `backend/db/schema.sql` - complete database schema
- `backend/scripts/setup_supabase.py` - automated setup
- `backend/scripts/verify_supabase.py` - verification
- `backend/db/README.md` - database guide
- `backend/sample.env` - updated configuration examples
- `docs/DEPLOYMENT.md` - updated with supabase steps

all changes committed to main branch with proper nonchalant style.
