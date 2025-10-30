"""Script to create database tables from SQLAlchemy models."""
import os
import sys
from sqlalchemy import inspect

# Add the project root directory to the Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Import our models and database connection
from app.db.database import Base, engine
from app.models import company, consent, policy, api_key

def create_tables():
    """Create all tables defined in SQLAlchemy models."""
    inspector = inspect(engine)
    existing_tables = inspector.get_table_names()
    
    if set(['companies', 'consent_records', 'consent_policies', 'api_keys']).issubset(existing_tables):
        print("Tables already exist. Skipping creation.")
        return
    
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully!")
    
    # Create indexes for better performance
    from sqlalchemy.sql import text
    conn = engine.connect()
    print("Creating indexes...")
    indexes = [
        # Consent records indexes
        "CREATE INDEX IF NOT EXISTS ix_consent_records_user_id_hash ON consent_records (user_id_hash)",
        "CREATE INDEX IF NOT EXISTS ix_consent_records_company_id ON consent_records (company_id)",
        "CREATE INDEX IF NOT EXISTS ix_consent_records_policy_id ON consent_records (policy_id)",
        "CREATE INDEX IF NOT EXISTS ix_consent_records_status ON consent_records (status)",
        
        # API keys indexes
        "CREATE INDEX IF NOT EXISTS ix_api_keys_company_id ON api_keys (company_id)",
        
        # Consent policies indexes
        "CREATE INDEX IF NOT EXISTS ix_consent_policies_company_id ON consent_policies (company_id)"
    ]
    
    for index_sql in indexes:
        try:
            conn.execute(text(index_sql))
        except Exception as e:
            print(f"Error creating index: {e}")
    
    conn.close()
    print("Indexes created successfully!")

if __name__ == "__main__":
    create_tables()