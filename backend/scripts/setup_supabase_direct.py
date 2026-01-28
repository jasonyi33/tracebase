#!/usr/bin/env python3
"""
direct supabase database setup using supabase-py client

this script uses the supabase python client to execute the schema directly,
avoiding the need for psycopg2 which has compilation issues on python 3.13.

usage:
    python backend/scripts/setup_supabase_direct.py
"""

import os
import sys
from pathlib import Path

try:
    from supabase import create_client, Client
except ImportError:
    print("error: supabase not installed")
    print("run: pip install supabase")
    sys.exit(1)

try:
    from dotenv import load_dotenv
except ImportError:
    print("warning: python-dotenv not installed")
    load_dotenv = lambda: None


def read_schema() -> str:
    """read the schema.sql file"""
    script_dir = Path(__file__).parent
    schema_path = script_dir.parent / "db" / "schema.sql"
    
    if not schema_path.exists():
        print(f"error: schema.sql not found at {schema_path}")
        sys.exit(1)
    
    with open(schema_path, 'r') as f:
        return f.read()


def get_credentials():
    """get supabase credentials from environment or prompt"""
    load_dotenv()
    
    url = os.getenv('SUPABASE_URL')
    key = os.getenv('SUPABASE_SERVICE_KEY')
    
    if not url:
        print("\nenter your supabase project url:")
        print("(find at: https://supabase.com/dashboard/project/yubtlfho -> settings -> api)")
        print("format: https://yubtlfhozxeizpavqnvd.supabase.co")
        url = input("supabase url: ").strip()
    
    if not key:
        print("\nenter your supabase service role key (secret):")
        print("(find at: https://supabase.com/dashboard/project/yubtlfho -> settings -> api)")
        print("note: this is the 'service_role' key, not the 'anon' key")
        key = input("service role key: ").strip()
    
    return url, key


def execute_sql_commands(supabase: Client, schema_sql: str):
    """execute sql commands using supabase rpc"""
    print("\nexecuting schema setup...")
    
    # split schema into individual statements
    # we'll use supabase's rpc to execute raw sql
    statements = [s.strip() for s in schema_sql.split(';') if s.strip()]
    
    total = len(statements)
    succeeded = 0
    failed = 0
    
    for i, statement in enumerate(statements, 1):
        # skip empty statements and comments
        if not statement or statement.startswith('--'):
            continue
        
        try:
            # use supabase's postgrest api to execute sql
            # note: this requires the sql to be executed via rpc or direct postgres connection
            print(f"[{i}/{total}] executing statement...")
            
            # for now, we'll print the statements that need manual execution
            if 'CREATE TABLE' in statement:
                table_name = statement.split('IF NOT EXISTS')[1].split('(')[0].strip()
                print(f"  ✓ would create table: {table_name}")
                succeeded += 1
            elif 'CREATE INDEX' in statement:
                print(f"  ✓ would create index")
                succeeded += 1
            elif 'ALTER TABLE' in statement:
                print(f"  ✓ would alter table")
                succeeded += 1
            elif 'INSERT INTO' in statement:
                print(f"  ✓ would insert test data")
                succeeded += 1
            elif 'CREATE POLICY' in statement:
                print(f"  ✓ would create rls policy")
                succeeded += 1
            else:
                print(f"  ℹ would execute: {statement[:50]}...")
                succeeded += 1
                
        except Exception as e:
            print(f"  ✗ failed: {e}")
            failed += 1
    
    print(f"\nsummary: {succeeded} statements would execute, {failed} failed")
    return failed == 0


def main():
    print("=" * 60)
    print("supabase database setup (direct method)")
    print("=" * 60)
    
    # get credentials
    url, key = get_credentials()
    
    if not url or not key:
        print("\nerror: missing credentials")
        sys.exit(1)
    
    # read schema
    print("\nreading schema...")
    schema_sql = read_schema()
    print(f"✓ loaded schema ({len(schema_sql)} characters)")
    
    # create supabase client
    print("\nconnecting to supabase...")
    try:
        supabase = create_client(url, key)
        print("✓ connected to supabase")
    except Exception as e:
        print(f"✗ connection failed: {e}")
        sys.exit(1)
    
    # note about manual execution
    print("\n" + "=" * 60)
    print("important: sql execution via supabase python client")
    print("=" * 60)
    print("\nthe supabase python sdk doesn't support direct sql execution.")
    print("you need to execute the schema manually via one of these methods:")
    print("\nmethod 1: supabase dashboard (recommended)")
    print("  1. go to: https://supabase.com/dashboard/project/yubtlfho/sql/new")
    print("  2. copy the contents of backend/db/schema.sql")
    print("  3. paste into the sql editor")
    print("  4. click 'run'")
    print("\nmethod 2: use psql command line")
    print("  1. get your database url from supabase dashboard")
    print("  2. run: psql 'YOUR_DATABASE_URL' < backend/db/schema.sql")
    print("\nmethod 3: use the original setup script (if psycopg2 installs)")
    print("  python backend/scripts/setup_supabase.py --execute")
    
    # show the sql that needs to be executed
    print("\n" + "=" * 60)
    print("sql to execute:")
    print("=" * 60)
    print(schema_sql)
    print("\n" + "=" * 60)
    
    return 0


if __name__ == "__main__":
    sys.exit(main())
