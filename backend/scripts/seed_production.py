#!/usr/bin/env python3
"""
Production Database Seeding Script

This script initializes the production database with:
1. Default company
2. Initial API keys (publishable and secret)
3. Default consent policies

Usage:
    python seed_production.py

Environment variables:
    DATABASE_URL: Production database connection string
    SECRET_KEY: Secret key for API key generation
"""

import os
import sys
import uuid
import secrets
import datetime
import argparse
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from cryptography.hazmat.primitives import hashing
from cryptography.hazmat.backends import default_backend

# Add the backend directory to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.models.company import Company
from app.models.api_key import ApiKey
from app.models.policy import ConsentPolicy

def generate_api_key(prefix):
    """Generate a secure API key with the given prefix"""
    # Generate 32 bytes of random data
    random_bytes = secrets.token_bytes(32)
    
    # Convert to hex string
    key_part = random_bytes.hex()
    
    # Return the key with prefix
    return f"{prefix}_{key_part}"

def hash_api_key(api_key):
    """Hash an API key for secure storage"""
    digest = hashing.Hash(hashing.SHA256(), backend=default_backend())
    digest.update(api_key.encode('utf-8'))
    return digest.finalize().hex()

def seed_database(db_url, company_name, company_email, company_domain):
    """Seed the production database with initial data"""
    print(f"Connecting to database: {db_url}")
    
    # Create database engine and session
    engine = create_engine(db_url)
    Session = sessionmaker(bind=engine)
    session = Session()
    
    try:
        # Check if company already exists
        existing_company = session.query(Company).filter(Company.email == company_email).first()
        
        if existing_company:
            print(f"Company '{company_name}' already exists, skipping creation")
            company_id = existing_company.id
        else:
            # Create default company
            company = Company(
                id=str(uuid.uuid4()),
                name=company_name,
                email=company_email,
                domain=company_domain,
                logo_url=None,
                created_at=datetime.datetime.now(),
                updated_at=datetime.datetime.now()
            )
            session.add(company)
            session.flush()
            company_id = company.id
            print(f"Created company: {company_name} (ID: {company_id})")
        
        # Create API keys if they don't exist
        existing_keys = session.query(ApiKey).filter(ApiKey.company_id == company_id).all()
        
        if existing_keys:
            print(f"API keys already exist for company, skipping creation")
        else:
            # Create publishable key (live)
            live_pk = generate_api_key("tb_live_pk")
            live_pk_hash = hash_api_key(live_pk)
            live_pk_key = ApiKey(
                id=str(uuid.uuid4()),
                company_id=company_id,
                name="Production Publishable Key",
                key_prefix=live_pk[:16],
                key_hash=live_pk_hash,
                type="publishable",
                environment="live",
                created_at=datetime.datetime.now()
            )
            session.add(live_pk_key)
            
            # Create secret key (live)
            live_sk = generate_api_key("tb_live_sk")
            live_sk_hash = hash_api_key(live_sk)
            live_sk_key = ApiKey(
                id=str(uuid.uuid4()),
                company_id=company_id,
                name="Production Secret Key",
                key_prefix=live_sk[:16],
                key_hash=live_sk_hash,
                type="secret",
                environment="live",
                created_at=datetime.datetime.now()
            )
            session.add(live_sk_key)
            
            # Create publishable key (test)
            test_pk = generate_api_key("tb_test_pk")
            test_pk_hash = hash_api_key(test_pk)
            test_pk_key = ApiKey(
                id=str(uuid.uuid4()),
                company_id=company_id,
                name="Test Publishable Key",
                key_prefix=test_pk[:16],
                key_hash=test_pk_hash,
                type="publishable",
                environment="test",
                created_at=datetime.datetime.now()
            )
            session.add(test_pk_key)
            
            # Create secret key (test)
            test_sk = generate_api_key("tb_test_sk")
            test_sk_hash = hash_api_key(test_sk)
            test_sk_key = ApiKey(
                id=str(uuid.uuid4()),
                company_id=company_id,
                name="Test Secret Key",
                key_prefix=test_sk[:16],
                key_hash=test_sk_hash,
                type="secret",
                environment="test",
                created_at=datetime.datetime.now()
            )
            session.add(test_sk_key)
            
            print(f"Created API keys for company")
            print(f"Live Publishable Key: {live_pk}")
            print(f"Live Secret Key: {live_sk}")
            print(f"Test Publishable Key: {test_pk}")
            print(f"Test Secret Key: {test_sk}")
        
        # Create default consent policy if it doesn't exist
        existing_policy = session.query(ConsentPolicy).filter(
            ConsentPolicy.company_id == company_id,
            ConsentPolicy.name == "Default Consent Policy"
        ).first()
        
        if existing_policy:
            print(f"Default policy already exists, skipping creation")
        else:
            policy = ConsentPolicy(
                id=str(uuid.uuid4()),
                company_id=company_id,
                name="Default Consent Policy",
                description="Standard data collection policy for AI training and product improvement",
                version="1.0",
                available_purposes=["ml_training", "analytics", "product_improvement", "research"],
                available_data_types=["chat_messages", "user_profile", "usage_statistics", "generated_content"],
                retention_periods=["30_days", "90_days", "1_year", "2_years", "5_years"],
                is_active=True,
                created_at=datetime.datetime.now(),
                updated_at=datetime.datetime.now()
            )
            session.add(policy)
            print(f"Created default consent policy")
        
        # Commit changes
        session.commit()
        print("Database seeding completed successfully!")
        
    except Exception as e:
        session.rollback()
        print(f"Error seeding database: {str(e)}")
        raise
    finally:
        session.close()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Seed the production database with initial data")
    parser.add_argument("--db-url", help="Database URL (overrides DATABASE_URL env var)", default=os.environ.get("DATABASE_URL"))
    parser.add_argument("--company", help="Company name", default="Tracebase, Inc.")
    parser.add_argument("--email", help="Company email", default="admin@tracebase.io")
    parser.add_argument("--domain", help="Company domain", default="tracebase.io")
    
    args = parser.parse_args()
    
    if not args.db_url:
        print("Error: DATABASE_URL environment variable must be set or provided via --db-url")
        sys.exit(1)
    
    seed_database(args.db_url, args.company, args.email, args.domain)