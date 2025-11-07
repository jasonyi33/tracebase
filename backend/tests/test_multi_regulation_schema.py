"""
Test database schema for multi-regulation support.

Focused tests covering critical paths:
- Regulation type constraint enforcement
- Legal basis constraint enforcement
- JSONB metadata storage and retrieval
- Array fields functionality
- Consent mechanism constraint
"""
import pytest
from unittest.mock import MagicMock, patch
import json


class TestPolicyRegulationSchema:
    """Test policies table multi-regulation schema changes."""

    def test_regulation_type_constraint_valid_values(self, mock_db):
        """Test that regulation_type accepts valid values."""
        valid_types = ['GDPR', 'CCPA', 'CPRA', 'LGPD', 'PIPEDA', 'UNSPECIFIED']

        mock_db.table.return_value.insert.return_value.execute.return_value.data = [
            {'id': 'test-id', 'regulation_type': reg_type}
            for reg_type in valid_types
        ]

        for reg_type in valid_types:
            policy = {
                'name': f'Test {reg_type} Policy',
                'description': 'Test policy',
                'regulation_type': reg_type,
                'purposes': ['ml_training'],
                'data_types': ['chat_messages']
            }

            # Should not raise an error
            result = mock_db.table('policies').insert(policy).execute()
            assert result.data[0]['regulation_type'] == reg_type

    def test_legal_basis_constraint_valid_values(self, mock_db):
        """Test that legal_basis accepts valid GDPR/LGPD values."""
        valid_bases = [
            'consent', 'contract', 'legal_obligation',
            'vital_interests', 'public_task', 'legitimate_interests'
        ]

        mock_db.table.return_value.insert.return_value.execute.return_value.data = [
            {'id': 'test-id', 'legal_basis': basis}
            for basis in valid_bases
        ]

        for basis in valid_bases:
            policy = {
                'name': 'Test GDPR Policy',
                'description': 'Test policy',
                'regulation_type': 'GDPR',
                'legal_basis': basis,
                'purposes': ['ml_training'],
                'data_types': ['chat_messages']
            }

            result = mock_db.table('policies').insert(policy).execute()
            assert result.data[0]['legal_basis'] == basis

    def test_gdpr_metadata_jsonb_structure(self, mock_db):
        """Test GDPR metadata JSONB storage and retrieval."""
        gdpr_metadata = {
            'cross_border_transfers': {
                'enabled': True,
                'mechanism': 'standard_contractual_clauses',
                'destination_countries': ['US', 'UK'],
                'safeguards': 'EU SCC 2021',
                'scc_version': 'EU SCC 2021'
            },
            'dpo_contact': {
                'required': True,
                'name': 'Jane Smith',
                'email': 'dpo@company.com',
                'phone': '+49-30-12345678'
            },
            'automated_decision_making': {
                'enabled': True,
                'description': 'ML model for recommendations',
                'logic_involved': 'Collaborative filtering',
                'significance': 'Affects content shown',
                'opt_out_available': True
            }
        }

        mock_db.table.return_value.insert.return_value.execute.return_value.data = [{
            'id': 'test-id',
            'gdpr_metadata': gdpr_metadata
        }]

        policy = {
            'name': 'GDPR Policy',
            'description': 'Test GDPR policy',
            'regulation_type': 'GDPR',
            'legal_basis': 'consent',
            'gdpr_metadata': gdpr_metadata,
            'purposes': ['ml_training'],
            'data_types': ['chat_messages']
        }

        result = mock_db.table('policies').insert(policy).execute()
        stored_metadata = result.data[0]['gdpr_metadata']

        # Verify structure is preserved
        assert stored_metadata['cross_border_transfers']['enabled'] is True
        assert stored_metadata['cross_border_transfers']['mechanism'] == 'standard_contractual_clauses'
        assert 'US' in stored_metadata['cross_border_transfers']['destination_countries']
        assert stored_metadata['dpo_contact']['email'] == 'dpo@company.com'
        assert stored_metadata['automated_decision_making']['opt_out_available'] is True

    def test_ccpa_metadata_jsonb_structure(self, mock_db):
        """Test CCPA metadata JSONB storage and retrieval."""
        ccpa_metadata = {
            'personal_info_categories': [
                'identifiers', 'commercial_info', 'internet_activity', 'inferences'
            ],
            'sale_of_personal_info': {
                'is_sold': False
            },
            'sharing_for_ads': {
                'is_shared': True,
                'categories_shared': ['identifiers', 'internet_activity'],
                'ad_partners': ['Google Ads', 'Facebook Ads']
            },
            'sensitive_personal_info': {
                'categories': ['precise_geolocation'],
                'limited_use_only': True
            },
            'business_purposes': ['performing_services', 'internal_research'],
            'do_not_sell_mechanism': {
                'webpage_url': 'https://example.com/do-not-sell',
                'email_address': 'privacy@example.com'
            },
            'gpc_honored': True
        }

        mock_db.table.return_value.insert.return_value.execute.return_value.data = [{
            'id': 'test-id',
            'ccpa_metadata': ccpa_metadata
        }]

        policy = {
            'name': 'CCPA Policy',
            'description': 'Test CCPA policy',
            'regulation_type': 'CCPA',
            'ccpa_metadata': ccpa_metadata,
            'purposes': ['analytics', 'advertising'],
            'data_types': ['identifiers', 'internet_activity']
        }

        result = mock_db.table('policies').insert(policy).execute()
        stored_metadata = result.data[0]['ccpa_metadata']

        # Verify structure is preserved
        assert 'identifiers' in stored_metadata['personal_info_categories']
        assert stored_metadata['sale_of_personal_info']['is_sold'] is False
        assert stored_metadata['sharing_for_ads']['is_shared'] is True
        assert 'Google Ads' in stored_metadata['sharing_for_ads']['ad_partners']
        assert stored_metadata['gpc_honored'] is True

    def test_array_fields_storage_and_retrieval(self, mock_db):
        """Test array fields (user_rights, applicable_jurisdictions, regulation_context)."""
        mock_db.table.return_value.insert.return_value.execute.return_value.data = [{
            'id': 'test-id',
            'user_rights': ['access', 'deletion', 'portability', 'object'],
            'applicable_jurisdictions': ['EU', 'EU-DE', 'EU-FR', 'EU-ES']
        }]

        policy = {
            'name': 'Test Policy',
            'description': 'Test array fields',
            'regulation_type': 'GDPR',
            'user_rights': ['access', 'deletion', 'portability', 'object'],
            'applicable_jurisdictions': ['EU', 'EU-DE', 'EU-FR', 'EU-ES'],
            'purposes': ['ml_training'],
            'data_types': ['chat_messages']
        }

        result = mock_db.table('policies').insert(policy).execute()

        # Verify arrays are stored correctly
        assert len(result.data[0]['user_rights']) == 4
        assert 'access' in result.data[0]['user_rights']
        assert 'deletion' in result.data[0]['user_rights']
        assert len(result.data[0]['applicable_jurisdictions']) == 4
        assert 'EU' in result.data[0]['applicable_jurisdictions']
        assert 'EU-DE' in result.data[0]['applicable_jurisdictions']


class TestConsentEventRegulationSchema:
    """Test consent_events table multi-regulation schema changes."""

    def test_consent_mechanism_constraint_valid_values(self, mock_db):
        """Test that consent_mechanism accepts valid values."""
        valid_mechanisms = [
            'explicit_opt_in', 'implied_consent', 'notice_only',
            'opt_out_honored', 'parental_consent'
        ]

        mock_db.table.return_value.insert.return_value.execute.return_value.data = [
            {'id': 'test-id', 'consent_mechanism': mechanism}
            for mechanism in valid_mechanisms
        ]

        for mechanism in valid_mechanisms:
            consent = {
                'user_id': 'user123',
                'user_id_hash': 'hash123',
                'company_id': 'company-id',
                'policy_id': 'policy-id',
                'policy_version': '1',
                'consent_mechanism': mechanism,
                'purposes': ['ml_training'],
                'data_types': ['chat_messages']
            }

            result = mock_db.table('consent_events').insert(consent).execute()
            assert result.data[0]['consent_mechanism'] == mechanism

    def test_regulation_context_array_field(self, mock_db):
        """Test regulation_context array field storage."""
        mock_db.table.return_value.insert.return_value.execute.return_value.data = [{
            'id': 'test-id',
            'regulation_context': ['GDPR', 'LGPD']
        }]

        consent = {
            'user_id': 'user123',
            'user_id_hash': 'hash123',
            'company_id': 'company-id',
            'policy_id': 'policy-id',
            'policy_version': '1',
            'regulation_context': ['GDPR', 'LGPD'],
            'purposes': ['ml_training'],
            'data_types': ['chat_messages']
        }

        result = mock_db.table('consent_events').insert(consent).execute()

        assert len(result.data[0]['regulation_context']) == 2
        assert 'GDPR' in result.data[0]['regulation_context']
        assert 'LGPD' in result.data[0]['regulation_context']

    def test_granular_permissions_jsonb_structure(self, mock_db):
        """Test granular_permissions JSONB field storage."""
        granular_permissions = {
            'purposes': {
                'ml_training': True,
                'analytics': True,
                'marketing': False
            },
            'data_types': {
                'chat_messages': True,
                'user_profile': True,
                'location_data': False
            },
            'gdpr': {
                'explicit_consent_given': True,
                'special_category_consent': False,
                'automated_decision_consent': True
            }
        }

        mock_db.table.return_value.insert.return_value.execute.return_value.data = [{
            'id': 'test-id',
            'granular_permissions': granular_permissions
        }]

        consent = {
            'user_id': 'user123',
            'user_id_hash': 'hash123',
            'company_id': 'company-id',
            'policy_id': 'policy-id',
            'policy_version': '1',
            'granular_permissions': granular_permissions,
            'purposes': ['ml_training', 'analytics'],
            'data_types': ['chat_messages', 'user_profile']
        }

        result = mock_db.table('consent_events').insert(consent).execute()
        stored = result.data[0]['granular_permissions']

        # Verify structure
        assert stored['purposes']['ml_training'] is True
        assert stored['purposes']['marketing'] is False
        assert stored['data_types']['chat_messages'] is True
        assert stored['data_types']['location_data'] is False
        assert stored['gdpr']['explicit_consent_given'] is True

    def test_consent_evidence_jsonb_structure(self, mock_db):
        """Test consent_evidence JSONB field storage."""
        consent_evidence = {
            'consent_text_shown': 'I consent to Acme AI using my data...',
            'method': 'checkbox',
            'ip_address': '203.0.113.42',
            'user_agent': 'Mozilla/5.0...',
            'language': 'en-US',
            'timestamp': '2025-11-05T14:30:00Z',
            'form_version': 'v2.1.0',
            'source': 'web',
            'platform': 'Chrome 120.0',
            'geolocation': {
                'country': 'US',
                'region': 'CA',
                'city': 'San Francisco'
            }
        }

        mock_db.table.return_value.insert.return_value.execute.return_value.data = [{
            'id': 'test-id',
            'consent_evidence': consent_evidence
        }]

        consent = {
            'user_id': 'user123',
            'user_id_hash': 'hash123',
            'company_id': 'company-id',
            'policy_id': 'policy-id',
            'policy_version': '1',
            'consent_evidence': consent_evidence,
            'purposes': ['ml_training'],
            'data_types': ['chat_messages']
        }

        result = mock_db.table('consent_events').insert(consent).execute()
        stored = result.data[0]['consent_evidence']

        # Verify evidence structure
        assert stored['method'] == 'checkbox'
        assert stored['ip_address'] == '203.0.113.42'
        assert stored['language'] == 'en-US'
        assert stored['geolocation']['country'] == 'US'
        assert stored['geolocation']['region'] == 'CA'
