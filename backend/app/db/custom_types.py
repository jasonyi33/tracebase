"""Module containing type wrappers to handle PostgreSQL types in SQLite."""
from sqlalchemy import types
import json
from sqlalchemy.ext.mutable import MutableList, MutableDict

class SqliteList(types.TypeDecorator):
    """Emulates PostgreSQL ARRAY type for SQLite backends."""
    
    impl = types.TEXT
    cache_ok = True

    def process_bind_param(self, value, dialect):
        """Convert list to JSON string when saving to database."""
        if value is not None:
            value = json.dumps(value)
        return value

    def process_result_value(self, value, dialect):
        """Convert JSON string to list when loading from database."""
        if value is not None:
            value = json.loads(value)
        return value

class SqliteJSON(types.TypeDecorator):
    """Emulates PostgreSQL JSONB type for SQLite backends."""
    
    impl = types.TEXT
    cache_ok = True

    def process_bind_param(self, value, dialect):
        """Convert dict to JSON string when saving to database."""
        if value is not None:
            value = json.dumps(value)
        return value

    def process_result_value(self, value, dialect):
        """Convert JSON string to dict when loading from database."""
        if value is not None:
            value = json.loads(value)
        return value

def ArrayType():
    """Return appropriate array type based on dialect."""
    from sqlalchemy.dialects import postgresql
    import os
    
    # Use ARRAY for PostgreSQL, JSON for SQLite
    if os.environ.get('DATABASE_URL', '').startswith('postgresql'):
        return postgresql.ARRAY(types.String)
    else:
        return SqliteList()

def JsonType():
    """Return appropriate JSON type based on dialect."""
    from sqlalchemy.dialects import postgresql
    import os
    
    # Use JSONB for PostgreSQL, JSON for SQLite
    if os.environ.get('DATABASE_URL', '').startswith('postgresql'):
        return postgresql.JSONB
    else:
        return SqliteJSON()