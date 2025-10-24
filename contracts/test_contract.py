#!/usr/bin/env python3
"""
Test script for Tracebase consent anchor contract.
This script tests the contract functionality.
"""
import unittest
from unittest.mock import MagicMock, patch

class TestConsentAnchorContract(unittest.TestCase):
    def setUp(self):
        # Mock contract and contract owner
        self.contract = MagicMock()
        self.owner = "0x" + "a" * 40
        self.company1 = "0x" + "b" * 40
        self.company2 = "0x" + "c" * 40
        
        # Sample hashes
        self.hash1 = "0x" + "1" * 64
        self.hash2 = "0x" + "2" * 64
        self.merkle_root = "0x" + "3" * 64
    
    def test_authorize_company(self):
        """Test authorizing a new company"""
        # Set up mock for is_authorized
        self.contract.is_authorized.return_value = True
        
        # Call authorize_company
        result = self.contract.authorize_company(self.company1)
        
        # Verify
        self.assertTrue(result)
        self.contract.is_authorized.assert_called_once_with(self.owner)
    
    def test_anchor_single_consent(self):
        """Test anchoring a single consent hash"""
        # Set up mocks
        self.contract.is_authorized.return_value = True
        self.contract.now.return_value = 1000
        
        # Call anchor_consent
        result = self.contract.anchor_consent(self.hash1)
        
        # Verify
        self.assertTrue(result)
        self.contract.is_authorized.assert_called_once()
        self.contract.emit.assert_called_once()
    
    def test_anchor_batch(self):
        """Test anchoring a batch of consents"""
        # Set up mocks
        self.contract.is_authorized.return_value = True
        self.contract.now.return_value = 1000
        
        # Call anchor_batch
        result = self.contract.anchor_batch(self.merkle_root, 10)
        
        # Verify
        self.assertTrue(result)
        self.contract.is_authorized.assert_called_once()
        self.contract.emit.assert_called_once()
    
    def test_verify_consent(self):
        """Test verifying a consent hash"""
        # Set up mock for merkle_roots.get
        self.contract.merkle_roots.get.return_value = {
            "company": self.owner,
            "timestamp": 1000,
            "batch_size": 1,
            "revoked": False
        }
        
        # Call verify_consent
        result = self.contract.verify_consent(self.hash1)
        
        # Verify
        self.assertTrue(result)
        self.contract.merkle_roots.get.assert_called_once_with(self.hash1)
    
    def test_verify_consent_revoked(self):
        """Test verifying a revoked consent hash"""
        # Set up mock for merkle_roots.get
        self.contract.merkle_roots.get.return_value = {
            "company": self.owner,
            "timestamp": 1000,
            "batch_size": 1,
            "revoked": True
        }
        
        # Call verify_consent
        result = self.contract.verify_consent(self.hash1)
        
        # Verify
        self.assertFalse(result)
        self.contract.merkle_roots.get.assert_called_once_with(self.hash1)
    
    def test_revoke_consent(self):
        """Test revoking a consent hash"""
        # Set up mocks
        self.contract.merkle_roots.get.return_value = {
            "company": self.owner,
            "timestamp": 1000,
            "batch_size": 1,
            "revoked": False
        }
        
        # Call revoke_consent
        result = self.contract.revoke_consent(self.hash1)
        
        # Verify
        self.assertTrue(result)
        self.contract.merkle_roots.get.assert_called_once_with(self.hash1)
        self.contract.emit.assert_called_once()

if __name__ == "__main__":
    unittest.main()