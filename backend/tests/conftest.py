"""
Test fixtures for backend tests.
"""
import os
import sys
import pytest
from unittest.mock import MagicMock, patch

# Add the parent directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

# Import app modules
from app.core import config
from app.db.database import get_db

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
def test_client():
    """Create a test client for the FastAPI app"""
    from fastapi.testclient import TestClient
    from app.main import app
    
    # Override the database dependency
    app.dependency_overrides[get_db] = lambda: MagicMock()
    
    with TestClient(app) as client:
        yield client
    
    # Remove the override after the test
    app.dependency_overrides = {}