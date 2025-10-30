"""add indexes

Revision ID: ff4e07357a90
Revises: 31af275f406a
Create Date: 2025-10-19 00:44:09.564837

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'ff4e07357a90'
down_revision: Union[str, Sequence[str], None] = '31af275f406a'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema with indexes for performance."""
    # Add index on consent_records.user_id_hash for quick user lookups
    op.create_index(op.f('ix_consent_records_user_id_hash'), 'consent_records', ['user_id_hash'], unique=False)
    
    # Add index on consent_records.company_id for filtering by company
    op.create_index(op.f('ix_consent_records_company_id'), 'consent_records', ['company_id'], unique=False)
    
    # Add index on consent_records.policy_id for filtering by policy
    op.create_index(op.f('ix_consent_records_policy_id'), 'consent_records', ['policy_id'], unique=False)
    
    # Add index on consent_records.status for filtering by status
    op.create_index(op.f('ix_consent_records_status'), 'consent_records', ['status'], unique=False)
    
    # Add index on api_keys.company_id for filtering by company
    op.create_index(op.f('ix_api_keys_company_id'), 'api_keys', ['company_id'], unique=False)
    
    # Add index on consent_policies.company_id for filtering by company
    op.create_index(op.f('ix_consent_policies_company_id'), 'consent_policies', ['company_id'], unique=False)


def downgrade() -> None:
    """Downgrade schema by removing indexes."""
    # Drop all created indexes
    op.drop_index(op.f('ix_consent_policies_company_id'), table_name='consent_policies')
    op.drop_index(op.f('ix_api_keys_company_id'), table_name='api_keys')
    op.drop_index(op.f('ix_consent_records_status'), table_name='consent_records')
    op.drop_index(op.f('ix_consent_records_policy_id'), table_name='consent_records')
    op.drop_index(op.f('ix_consent_records_company_id'), table_name='consent_records')
    op.drop_index(op.f('ix_consent_records_user_id_hash'), table_name='consent_records')
