#!/usr/bin/env python3
"""
Supabase Database Verification Script

Verifies that all required tables, indexes, and policies exist in your Supabase database.

Usage:
    # interactive mode
    python backend/scripts/verify_supabase.py

    # with database url
    python backend/scripts/verify_supabase.py --url $DATABASE_URL

    # check specific table
    python backend/scripts/verify_supabase.py --table consent_events

Requirements:
    pip install psycopg2-binary python-dotenv
"""

import argparse
import os
import sys
from pathlib import Path
from typing import List, Dict, Any, Optional

try:
    import psycopg2
    from psycopg2 import sql as psycopg2_sql
except ImportError:
    print("error: psycopg2 not installed")
    print("run: pip install psycopg2-binary")
    sys.exit(1)

try:
    from dotenv import load_dotenv
except ImportError:
    load_dotenv = lambda: None


class Colors:
    """terminal colors"""
    OKGREEN = '\033[92m'
    WARNING = '\033[93m'
    FAIL = '\033[91m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'
    CYAN = '\033[96m'


def print_success(message: str):
    print(f"{Colors.OKGREEN}✓ {message}{Colors.ENDC}")


def print_error(message: str):
    print(f"{Colors.FAIL}✗ {message}{Colors.ENDC}")


def print_info(message: str):
    print(f"{Colors.CYAN}ℹ {message}{Colors.ENDC}")


def get_database_url() -> str:
    """get database url from args or env"""
    load_dotenv()
    url = os.getenv('DATABASE_URL') or os.getenv('SUPABASE_URL')
    
    if not url:
        url = input("database url: ").strip()
    
    if not url:
        print_error("database url required")
        sys.exit(1)
    
    return url


def check_tables(conn) -> Dict[str, bool]:
    """check if all required tables exist"""
    print_info("checking tables...")
    
    expected_tables = {
        'companies': 'company records',
        'consent_policies': 'consent policies with multi-regulation support',
        'consent_events': 'consent events with blockchain anchoring',
        'api_keys': 'api key management'
    }
    
    cursor = conn.cursor()
    results = {}
    
    for table_name, description in expected_tables.items():
        cursor.execute("""
            SELECT EXISTS (
                SELECT FROM pg_tables 
                WHERE schemaname = 'public' 
                AND tablename = %s
            );
        """, (table_name,))
        
        exists = cursor.fetchone()[0]
        results[table_name] = exists
        
        if exists:
            # get row count
            cursor.execute(psycopg2_sql.SQL("SELECT COUNT(*) FROM {}").format(
                psycopg2_sql.Identifier(table_name)
            ))
            count = cursor.fetchone()[0]
            print_success(f"{table_name} exists ({count} rows) - {description}")
        else:
            print_error(f"{table_name} missing - {description}")
    
    cursor.close()
    return results


def check_columns(conn, table_name: str) -> bool:
    """check if table has expected columns"""
    expected_columns = {
        'companies': ['id', 'name', 'contact_email', 'logo_url', 'domain', 'created_at', 'updated_at'],
        'consent_policies': [
            'id', 'company_id', 'name', 'description', 'version',
            'available_purposes', 'available_data_types', 'retention_periods',
            'regulation_type', 'jurisdictions', 'legal_basis', 'privacy_contact',
            'gdpr_metadata', 'ccpa_metadata', 'lgpd_metadata', 'pipeda_metadata',
            'is_active', 'created_at', 'updated_at'
        ],
        'consent_events': [
            'consent_id', 'user_id', 'user_id_hash', 'company_id', 'policy_id',
            'policy_version', 'purposes', 'data_types', 'retention_period', 'status',
            'proof_hash', 'blockchain_tx_id', 'merkle_proof', 'merkle_root', 'block_number',
            'created_at', 'anchored_at', 'revoked', 'revoked_at', 'revocation_reason',
            'expires_at', 'metadata'
        ],
        'api_keys': [
            'id', 'company_id', 'name', 'key_prefix', 'key_hash', 'type',
            'environment', 'created_at', 'last_used_at', 'revoked', 'revoked_at'
        ]
    }
    
    if table_name not in expected_columns:
        return True
    
    print_info(f"checking columns for {table_name}...")
    
    cursor = conn.cursor()
    cursor.execute("""
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = %s
    """, (table_name,))
    
    actual_columns = {row[0] for row in cursor.fetchall()}
    expected = set(expected_columns[table_name])
    
    missing = expected - actual_columns
    extra = actual_columns - expected
    
    if missing:
        print_error(f"missing columns in {table_name}: {', '.join(missing)}")
        cursor.close()
        return False
    
    if extra:
        print_info(f"extra columns in {table_name}: {', '.join(extra)}")
    
    print_success(f"{table_name} has all {len(expected)} expected columns")
    cursor.close()
    return True


def check_indexes(conn) -> Dict[str, bool]:
    """check if important indexes exist"""
    print_info("checking indexes...")
    
    expected_indexes = [
        'idx_consent_events_user_id_hash',
        'idx_consent_events_company_id',
        'idx_consent_events_policy_id',
        'idx_consent_events_status',
        'idx_consent_events_created_at',
        'idx_consent_events_blockchain_tx_id',
        'idx_consent_events_merkle_root',
        'idx_consent_policies_company_id',
        'idx_consent_policies_regulation_type',
        'idx_api_keys_company_id'
    ]
    
    cursor = conn.cursor()
    results = {}
    
    for index_name in expected_indexes:
        cursor.execute("""
            SELECT EXISTS (
                SELECT FROM pg_indexes 
                WHERE schemaname = 'public' 
                AND indexname = %s
            );
        """, (index_name,))
        
        exists = cursor.fetchone()[0]
        results[index_name] = exists
        
        if exists:
            print_success(f"{index_name}")
        else:
            print_error(f"{index_name} missing")
    
    cursor.close()
    return results


def check_rls_policies(conn) -> Dict[str, int]:
    """check row level security policies"""
    print_info("checking row level security policies...")
    
    tables = ['companies', 'consent_policies', 'consent_events', 'api_keys']
    cursor = conn.cursor()
    results = {}
    
    for table in tables:
        cursor.execute("""
            SELECT COUNT(*) 
            FROM pg_policies 
            WHERE schemaname = 'public' 
            AND tablename = %s
        """, (table,))
        
        count = cursor.fetchone()[0]
        results[table] = count
        
        if count > 0:
            print_success(f"{table} has {count} rls policies")
        else:
            print_error(f"{table} has no rls policies")
    
    cursor.close()
    return results


def check_test_data(conn) -> bool:
    """check if test company and policy exist"""
    print_info("checking test data...")
    
    cursor = conn.cursor()
    
    # check test company
    cursor.execute("""
        SELECT EXISTS (
            SELECT FROM companies 
            WHERE id = '550e8400-e29b-41d4-a716-446655440000'
        );
    """)
    has_test_company = cursor.fetchone()[0]
    
    if has_test_company:
        print_success("test company exists (id: 550e8400-e29b-41d4-a716-446655440000)")
    else:
        print_error("test company missing")
    
    # check test policy
    cursor.execute("""
        SELECT EXISTS (
            SELECT FROM consent_policies 
            WHERE id = '6ba7b810-9dad-11d1-80b4-00c04fd430c8'
        );
    """)
    has_test_policy = cursor.fetchone()[0]
    
    if has_test_policy:
        print_success("test policy exists (id: 6ba7b810-9dad-11d1-80b4-00c04fd430c8)")
    else:
        print_error("test policy missing")
    
    cursor.close()
    return has_test_company and has_test_policy


def main():
    parser = argparse.ArgumentParser(description="verify supabase database setup")
    parser.add_argument('--url', help='database connection url')
    parser.add_argument('--table', help='check specific table only')
    
    args = parser.parse_args()
    
    print("\n" + "=" * 60)
    print("tracebase supabase verification")
    print("=" * 60 + "\n")
    
    # get database url
    database_url = args.url or get_database_url()
    
    # connect
    try:
        print_info("connecting to database...")
        conn = psycopg2.connect(database_url)
        print_success("connected successfully")
    except Exception as e:
        print_error(f"connection failed: {e}")
        sys.exit(1)
    
    try:
        all_good = True
        
        if args.table:
            # check specific table
            table_results = check_tables(conn)
            if not table_results.get(args.table, False):
                all_good = False
            else:
                if not check_columns(conn, args.table):
                    all_good = False
        else:
            # check everything
            table_results = check_tables(conn)
            if not all(table_results.values()):
                all_good = False
            
            # check columns for each table
            for table in table_results.keys():
                if table_results[table]:
                    if not check_columns(conn, table):
                        all_good = False
            
            # check indexes
            index_results = check_indexes(conn)
            if not all(index_results.values()):
                all_good = False
            
            # check rls policies
            policy_results = check_rls_policies(conn)
            if any(count == 0 for count in policy_results.values()):
                all_good = False
            
            # check test data
            if not check_test_data(conn):
                all_good = False
        
        conn.close()
        
        print("\n" + "=" * 60)
        if all_good:
            print_success("all verifications passed")
            print("your supabase database is configured correctly for tracebase")
        else:
            print_error("some verifications failed")
            print("run setup_supabase.py to fix issues")
        print("=" * 60 + "\n")
        
        sys.exit(0 if all_good else 1)
        
    except Exception as e:
        print_error(f"verification error: {e}")
        conn.close()
        sys.exit(1)


if __name__ == '__main__':
    main()
