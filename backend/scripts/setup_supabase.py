#!/usr/bin/env python3
"""
Automated Supabase Database Setup Script

This script connects to your Supabase Postgres database and executes the schema.sql file
to create all necessary tables, indexes, and security policies.

Usage:
    # Interactive mode (prompts for credentials)
    python backend/scripts/setup_supabase.py

    # With DATABASE_URL from environment
    python backend/scripts/setup_supabase.py --url $DATABASE_URL --execute

    # Dry run (show SQL without executing)
    python backend/scripts/setup_supabase.py --url $DATABASE_URL --dry-run

    # Using Supabase connection string
    python backend/scripts/setup_supabase.py --url "postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-us-west-1.pooler.supabase.com:5432/postgres" --execute

Requirements:
    pip install psycopg2-binary python-dotenv
"""

import argparse
import os
import sys
from pathlib import Path
from typing import Optional

try:
    import psycopg2
    from psycopg2 import sql
except ImportError:
    print("error: psycopg2 not installed")
    print("run: pip install psycopg2-binary")
    sys.exit(1)

try:
    from dotenv import load_dotenv
except ImportError:
    print("warning: python-dotenv not installed, skipping .env file loading")
    load_dotenv = lambda: None


class Colors:
    """terminal colors for prettier output"""
    HEADER = '\033[95m'
    OKBLUE = '\033[94m'
    OKCYAN = '\033[96m'
    OKGREEN = '\033[92m'
    WARNING = '\033[93m'
    FAIL = '\033[91m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'


def print_header(message: str):
    """print colored header"""
    print(f"\n{Colors.HEADER}{Colors.BOLD}{'=' * 60}{Colors.ENDC}")
    print(f"{Colors.HEADER}{Colors.BOLD}{message}{Colors.ENDC}")
    print(f"{Colors.HEADER}{Colors.BOLD}{'=' * 60}{Colors.ENDC}\n")


def print_success(message: str):
    """print success message"""
    print(f"{Colors.OKGREEN}✓ {message}{Colors.ENDC}")


def print_error(message: str):
    """print error message"""
    print(f"{Colors.FAIL}✗ {message}{Colors.ENDC}")


def print_warning(message: str):
    """print warning message"""
    print(f"{Colors.WARNING}⚠ {message}{Colors.ENDC}")


def print_info(message: str):
    """print info message"""
    print(f"{Colors.OKCYAN}ℹ {message}{Colors.ENDC}")


def get_schema_path() -> Path:
    """get path to schema.sql file"""
    script_dir = Path(__file__).parent
    schema_path = script_dir.parent / "db" / "schema.sql"
    
    if not schema_path.exists():
        print_error(f"schema.sql not found at: {schema_path}")
        sys.exit(1)
    
    return schema_path


def read_schema(schema_path: Path) -> str:
    """read schema.sql file"""
    with open(schema_path, 'r') as f:
        return f.read()


def get_database_url_from_env() -> Optional[str]:
    """try to get database url from environment"""
    load_dotenv()
    return os.getenv('DATABASE_URL') or os.getenv('SUPABASE_URL')


def prompt_for_database_url() -> str:
    """prompt user for database connection string"""
    print_header("supabase connection setup")
    print("enter your supabase database connection string.")
    print("\nfind it in your supabase dashboard:")
    print("  1. go to: https://supabase.com/dashboard/project/YOUR_PROJECT")
    print("  2. click 'project settings' → 'database'")
    print("  3. copy 'connection string' under 'connection pooling'")
    print("\nformat: postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-region.pooler.supabase.com:5432/postgres")
    print()
    
    url = input("database url: ").strip()
    
    if not url:
        print_error("database url required")
        sys.exit(1)
    
    return url


def test_connection(database_url: str) -> bool:
    """test database connection"""
    print_info("testing database connection...")
    
    try:
        conn = psycopg2.connect(database_url)
        cursor = conn.cursor()
        cursor.execute("SELECT version();")
        version = cursor.fetchone()[0]
        cursor.close()
        conn.close()
        
        print_success("connection successful")
        print(f"  postgres version: {version.split(',')[0]}")
        return True
        
    except psycopg2.OperationalError as e:
        print_error(f"connection failed: {e}")
        return False
    except Exception as e:
        print_error(f"unexpected error: {e}")
        return False


def execute_schema(database_url: str, schema_sql: str, dry_run: bool = False) -> bool:
    """execute schema.sql against database"""
    
    if dry_run:
        print_header("dry run mode - sql preview")
        print(schema_sql)
        print_info("dry run complete - no changes made to database")
        return True
    
    print_info("executing schema...")
    
    try:
        conn = psycopg2.connect(database_url)
        conn.autocommit = False
        cursor = conn.cursor()
        
        # execute the entire schema
        cursor.execute(schema_sql)
        
        # commit transaction
        conn.commit()
        
        cursor.close()
        conn.close()
        
        print_success("schema executed successfully")
        return True
        
    except psycopg2.Error as e:
        print_error(f"database error: {e}")
        if 'conn' in locals():
            conn.rollback()
            conn.close()
        return False
    except Exception as e:
        print_error(f"unexpected error: {e}")
        if 'conn' in locals():
            conn.rollback()
            conn.close()
        return False


def verify_tables(database_url: str) -> bool:
    """verify all expected tables were created"""
    print_info("verifying tables...")
    
    expected_tables = ['companies', 'consent_policies', 'consent_events', 'api_keys']
    
    try:
        conn = psycopg2.connect(database_url)
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT tablename FROM pg_tables 
            WHERE schemaname = 'public' 
            AND tablename IN %s
        """, (tuple(expected_tables),))
        
        found_tables = [row[0] for row in cursor.fetchall()]
        
        cursor.close()
        conn.close()
        
        missing_tables = set(expected_tables) - set(found_tables)
        
        if missing_tables:
            print_warning(f"missing tables: {', '.join(missing_tables)}")
            return False
        
        print_success(f"all {len(expected_tables)} tables verified")
        for table in found_tables:
            print(f"  ✓ {table}")
        
        return True
        
    except Exception as e:
        print_error(f"verification failed: {e}")
        return False


def main():
    parser = argparse.ArgumentParser(
        description="automated supabase database setup",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__
    )
    parser.add_argument(
        '--url',
        help='database connection url (or use DATABASE_URL env var)'
    )
    parser.add_argument(
        '--execute',
        action='store_true',
        help='execute the schema (required for safety)'
    )
    parser.add_argument(
        '--dry-run',
        action='store_true',
        help='show sql without executing'
    )
    parser.add_argument(
        '--skip-verification',
        action='store_true',
        help='skip table verification after execution'
    )
    
    args = parser.parse_args()
    
    print_header("tracebase supabase setup")
    
    # get database url
    database_url = args.url or get_database_url_from_env()
    
    if not database_url:
        database_url = prompt_for_database_url()
    
    # get schema
    schema_path = get_schema_path()
    print_info(f"reading schema from: {schema_path}")
    schema_sql = read_schema(schema_path)
    
    # test connection
    if not test_connection(database_url):
        print_error("cannot proceed without valid database connection")
        sys.exit(1)
    
    # check if user wants to execute
    if not args.execute and not args.dry_run:
        print_warning("no action specified")
        print("use --execute to run the schema, or --dry-run to preview")
        sys.exit(0)
    
    # execute schema
    if not execute_schema(database_url, schema_sql, dry_run=args.dry_run):
        print_error("schema execution failed")
        sys.exit(1)
    
    # verify tables (unless skipped or dry run)
    if not args.dry_run and not args.skip_verification:
        if not verify_tables(database_url):
            print_warning("some tables may not have been created correctly")
            sys.exit(1)
    
    # success
    print_header("setup complete")
    print_success("supabase database is ready for tracebase")
    print("\nnext steps:")
    print("  1. update your backend/.env file with supabase credentials")
    print("  2. run backend tests: cd backend && pytest tests/")
    print("  3. start backend server: cd backend && uvicorn main:app --reload")


if __name__ == '__main__':
    main()
