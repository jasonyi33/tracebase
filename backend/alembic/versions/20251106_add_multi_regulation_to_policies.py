"""add multi-regulation support to policies

Revision ID: 20251106_policies_reg
Revises: ff4e07357a90
Create Date: 2025-11-06 00:00:00.000000

Adds multi-regulation support to policies table:
- regulation_type column with CHECK constraint (GDPR, CCPA, CPRA, LGPD, PIPEDA, UNSPECIFIED)
- legal_basis column with CHECK constraint
- Regulation-specific metadata JSONB columns
- Array columns for user_rights and applicable_jurisdictions
- Privacy contact fields
- Timestamps for effective_date and last_reviewed_date
- GIN indexes for JSONB and array columns

Default regulation_type is 'UNSPECIFIED' for backward compatibility with existing policies.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '20251106_policies_reg'
down_revision: Union[str, Sequence[str], None] = 'ff4e07357a90'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add multi-regulation support columns to policies table."""

    # Add regulation type column with default for backward compatibility
    op.add_column('policies', sa.Column('regulation_type', sa.VARCHAR(20),
                  nullable=False, server_default='UNSPECIFIED'))

    # Add legal basis column (for GDPR/LGPD)
    op.add_column('policies', sa.Column('legal_basis', sa.VARCHAR(50), nullable=True))

    # Add sensitive data and consent age columns
    op.add_column('policies', sa.Column('is_sensitive_data', sa.Boolean(),
                  nullable=False, server_default='false'))
    op.add_column('policies', sa.Column('minimum_consent_age', sa.Integer(),
                  nullable=False, server_default='16'))

    # Add array columns for user rights and jurisdictions
    op.add_column('policies', sa.Column('user_rights', postgresql.ARRAY(sa.Text()),
                  nullable=False, server_default="ARRAY['access', 'deletion']::text[]"))
    op.add_column('policies', sa.Column('applicable_jurisdictions',
                  postgresql.ARRAY(sa.Text()),
                  nullable=False, server_default='ARRAY[]::text[]'))

    # Add privacy contact fields
    op.add_column('policies', sa.Column('privacy_notice_url', sa.Text(), nullable=True))
    op.add_column('policies', sa.Column('privacy_contact_email', sa.Text(), nullable=True))

    # Add timestamp columns
    op.add_column('policies', sa.Column('effective_date',
                  sa.TIMESTAMP(timezone=True), server_default=sa.text('NOW()')))
    op.add_column('policies', sa.Column('last_reviewed_date',
                  sa.TIMESTAMP(timezone=True), nullable=True))

    # Add JSONB columns for regulation-specific metadata
    op.add_column('policies', sa.Column('gdpr_metadata', postgresql.JSONB(), nullable=True))
    op.add_column('policies', sa.Column('ccpa_metadata', postgresql.JSONB(), nullable=True))
    op.add_column('policies', sa.Column('lgpd_metadata', postgresql.JSONB(), nullable=True))
    op.add_column('policies', sa.Column('pipeda_metadata', postgresql.JSONB(), nullable=True))
    op.add_column('policies', sa.Column('compliance_metadata', postgresql.JSONB(), nullable=True))

    # Add check constraint for regulation_type
    op.create_check_constraint(
        'check_regulation_type',
        'policies',
        "regulation_type IN ('GDPR', 'CCPA', 'CPRA', 'LGPD', 'PIPEDA', 'UNSPECIFIED')"
    )

    # Add check constraint for legal_basis
    op.create_check_constraint(
        'check_legal_basis',
        'policies',
        """legal_basis IS NULL OR
           legal_basis IN ('consent', 'contract', 'legal_obligation',
                          'vital_interests', 'public_task', 'legitimate_interests')"""
    )

    # Create indexes for query performance

    # Index on regulation_type for filtering policies by regulation
    op.create_index('idx_policies_regulation_type', 'policies', ['regulation_type'])

    # GIN index on applicable_jurisdictions for array queries
    op.create_index('idx_policies_jurisdictions', 'policies', ['applicable_jurisdictions'],
                    postgresql_using='gin')

    # GIN indexes on JSONB columns for fast querying of metadata
    op.create_index('idx_policies_gdpr_metadata', 'policies', ['gdpr_metadata'],
                    postgresql_using='gin')
    op.create_index('idx_policies_ccpa_metadata', 'policies', ['ccpa_metadata'],
                    postgresql_using='gin')
    op.create_index('idx_policies_lgpd_metadata', 'policies', ['lgpd_metadata'],
                    postgresql_using='gin')
    op.create_index('idx_policies_pipeda_metadata', 'policies', ['pipeda_metadata'],
                    postgresql_using='gin')


def downgrade() -> None:
    """Remove multi-regulation support columns from policies table."""

    # Drop indexes first
    op.drop_index('idx_policies_pipeda_metadata', table_name='policies')
    op.drop_index('idx_policies_lgpd_metadata', table_name='policies')
    op.drop_index('idx_policies_ccpa_metadata', table_name='policies')
    op.drop_index('idx_policies_gdpr_metadata', table_name='policies')
    op.drop_index('idx_policies_jurisdictions', table_name='policies')
    op.drop_index('idx_policies_regulation_type', table_name='policies')

    # Drop check constraints
    op.drop_constraint('check_legal_basis', 'policies', type_='check')
    op.drop_constraint('check_regulation_type', 'policies', type_='check')

    # Drop columns
    op.drop_column('policies', 'compliance_metadata')
    op.drop_column('policies', 'pipeda_metadata')
    op.drop_column('policies', 'lgpd_metadata')
    op.drop_column('policies', 'ccpa_metadata')
    op.drop_column('policies', 'gdpr_metadata')
    op.drop_column('policies', 'last_reviewed_date')
    op.drop_column('policies', 'effective_date')
    op.drop_column('policies', 'privacy_contact_email')
    op.drop_column('policies', 'privacy_notice_url')
    op.drop_column('policies', 'applicable_jurisdictions')
    op.drop_column('policies', 'user_rights')
    op.drop_column('policies', 'minimum_consent_age')
    op.drop_column('policies', 'is_sensitive_data')
    op.drop_column('policies', 'legal_basis')
    op.drop_column('policies', 'regulation_type')
