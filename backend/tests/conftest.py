"""
Test fixtures for backend tests.
"""
import os
import sys
import pytest
from unittest.mock import MagicMock, patch, AsyncMock

# Add the parent directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

# Set required env vars before any app imports trigger Settings() validation
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-ci-only")
os.environ.setdefault("USE_MOCK_BLOCKCHAIN", "true")

# Mock Supabase BEFORE importing main or any app modules
@pytest.fixture(scope="session", autouse=True)
def mock_supabase_client():
    """Mock Supabase client to prevent network calls during test collection"""
    mock_supabase = MagicMock()
    mock_supabase.table.return_value = MagicMock()
    mock_supabase.table.return_value.select.return_value = MagicMock()
    mock_supabase.table.return_value.insert.return_value = MagicMock()
    mock_supabase.table.return_value.update.return_value = MagicMock()
    mock_supabase.table.return_value.delete.return_value = MagicMock()
    
    with patch('app.db.database.get_supabase', return_value=mock_supabase):
        with patch('app.db.database.create_client', return_value=mock_supabase):
            yield mock_supabase

# Import app modules AFTER mocking
from app.core import config
from app.db.database import get_supabase

@pytest.fixture
def mock_db():
    """Provides a mock database session"""
    mock = MagicMock()
    return mock

@pytest.fixture
def mock_settings():
    """Provides mock application settings"""
    mock_settings = MagicMock()
    mock_settings.USE_MOCK_BLOCKCHAIN = True
    mock_settings.BLOCKCHAIN_RPC_URL = "http://localhost:8545"
    mock_settings.MIDNIGHT_NETWORK = "testnet"
    mock_settings.SECRET_KEY = "test_secret_key"
    mock_settings.ALGORITHM = "HS256"
    mock_settings.ACCESS_TOKEN_EXPIRE_MINUTES = 30
    return mock_settings

@pytest.fixture
def test_client(mock_supabase_client):
    """Create a test client for the FastAPI app"""
    from fastapi.testclient import TestClient
    from main import app

    # Override the database dependency
    app.dependency_overrides[get_supabase] = lambda: mock_supabase_client

    with TestClient(app) as client:
        yield client

    # Remove the override after the test
    app.dependency_overrides = {}