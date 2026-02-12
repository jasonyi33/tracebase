"""add per-record asset provenance fields to consent_records

Revision ID: 20260211_asset_prov
Revises: 20251106_add_multi_regulation_to_consent_records
Create Date: 2026-02-11 00:00:00.000000

Adds per-record provenance tracking for asset-level consent:
- source_url: Original URL where data was collected
- source_domain: Extracted domain for opt-out matching (indexed)
- asset_id: Unique asset identifier (indexed)
- asset_type: Type of asset (image, text, audio, video, dataset, etc.)
- asset_metadata: JSONB field for custom asset metadata (C2PA compatible)
- content_hash: SHA-256 hash of content for verification (indexed)

Also creates domain_optouts table for tracking domain-level opt-out requests.

This migration enables:
1. Per-record provenance tracking (solving the dataset-level tracking limitation)
2. Domain-based opt-out matching (e.g., nytimes.com opts out -> revoke all consents
   sourced from nytimes.com)
3. Asset-level consent verification for AI training data
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '20260211_asset_prov'
down_revision: Union[str, Sequence[str], None] = '20251106_consent_reg'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add asset provenance fields to consent_records and create domain_optouts table."""

    # Add provenance columns to consent_records table
    op.add_column('consent_records',
                  sa.Column('source_url', sa.Text(), nullable=True,
                            comment='Original URL where data/asset was collected'))
    op.add_column('consent_records',
                  sa.Column('source_domain', sa.VARCHAR(255), nullable=True,
                            comment='Extracted domain from source_url for opt-out matching'))
    op.add_column('consent_records',
                  sa.Column('asset_id', sa.VARCHAR(255), nullable=True,
                            comment='Unique identifier for the asset this consent covers'))
    op.add_column('consent_records',
                  sa.Column('asset_type', sa.VARCHAR(50), nullable=True,
                            comment='Type of asset: image, text, audio, video, dataset, document, code, other'))
    op.add_column('consent_records',
                  sa.Column('asset_metadata', postgresql.JSONB(), nullable=True,
                            comment='Custom metadata for the asset (C2PA compatible)'))
    op.add_column('consent_records',
                  sa.Column('content_hash', sa.VARCHAR(64), nullable=True,
                            comment='SHA-256 hash of asset content for verification'))

    # Add check constraint for asset_type
    op.create_check_constraint(
        'check_asset_type',
        'consent_records',
        """asset_type IS NULL OR
           asset_type IN ('image', 'text', 'audio', 'video', 'dataset',
                         'document', 'code', 'other')"""
    )

    # Create indexes for querying by provenance fields

    # Index on source_domain for domain-based opt-out matching
    # This is the critical index for matching opt-out requests to consents
    op.create_index('idx_consent_source_domain', 'consent_records', ['source_domain'],
                    postgresql_where=sa.text('source_domain IS NOT NULL'))

    # Index on asset_id for asset-level consent lookup
    op.create_index('idx_consent_asset_id', 'consent_records', ['asset_id'],
                    postgresql_where=sa.text('asset_id IS NOT NULL'))

    # Index on content_hash for content-based lookup
    op.create_index('idx_consent_content_hash', 'consent_records', ['content_hash'],
                    postgresql_where=sa.text('content_hash IS NOT NULL'))

    # Composite index for company + domain queries (common pattern for opt-out processing)
    op.create_index('idx_consent_company_domain', 'consent_records',
                    ['company_id', 'source_domain'],
                    postgresql_where=sa.text('source_domain IS NOT NULL'))

    # GIN index on asset_metadata for querying custom fields
    op.create_index('idx_consent_asset_metadata', 'consent_records', ['asset_metadata'],
                    postgresql_using='gin',
                    postgresql_where=sa.text('asset_metadata IS NOT NULL'))

    # Create domain_optouts table for tracking domain-level opt-out requests
    op.create_table(
        'domain_optouts',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True,
                  server_default=sa.text('gen_random_uuid()')),
        sa.Column('domain', sa.VARCHAR(255), nullable=False,
                  comment='Domain that has opted out (e.g., nytimes.com)'),
        sa.Column('company_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('reason', sa.Text(), nullable=True,
                  comment='Reason for opt-out'),
        sa.Column('metadata', postgresql.JSONB(), nullable=True,
                  comment='Additional opt-out metadata'),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True),
                  server_default=sa.text('NOW()'),
                  comment='When the opt-out was registered'),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true',
                  comment='Whether the opt-out is currently active'),
        sa.Column('deactivated_at', sa.TIMESTAMP(timezone=True), nullable=True,
                  comment='When the opt-out was deactivated (if applicable)'),
        sa.ForeignKeyConstraint(['company_id'], ['companies.id'], ondelete='CASCADE'),
    )

    # Create indexes for domain_optouts
    op.create_index('idx_optouts_domain', 'domain_optouts', ['domain'])
    op.create_index('idx_optouts_company', 'domain_optouts', ['company_id'])
    op.create_index('idx_optouts_company_domain', 'domain_optouts',
                    ['company_id', 'domain'], unique=True)
    op.create_index('idx_optouts_active', 'domain_optouts',
                    ['company_id', 'is_active'],
                    postgresql_where=sa.text('is_active = true'))


def downgrade() -> None:
    """Remove asset provenance fields and domain_optouts table."""

    # Drop domain_optouts table and indexes
    op.drop_index('idx_optouts_active', table_name='domain_optouts')
    op.drop_index('idx_optouts_company_domain', table_name='domain_optouts')
    op.drop_index('idx_optouts_company', table_name='domain_optouts')
    op.drop_index('idx_optouts_domain', table_name='domain_optouts')
    op.drop_table('domain_optouts')

    # Drop indexes on consent_records
    op.drop_index('idx_consent_asset_metadata', table_name='consent_records')
    op.drop_index('idx_consent_company_domain', table_name='consent_records')
    op.drop_index('idx_consent_content_hash', table_name='consent_records')
    op.drop_index('idx_consent_asset_id', table_name='consent_records')
    op.drop_index('idx_consent_source_domain', table_name='consent_records')

    # Drop check constraint
    op.drop_constraint('check_asset_type', 'consent_records', type_='check')

    # Drop columns from consent_records
    op.drop_column('consent_records', 'content_hash')
    op.drop_column('consent_records', 'asset_metadata')
    op.drop_column('consent_records', 'asset_type')
    op.drop_column('consent_records', 'asset_id')
    op.drop_column('consent_records', 'source_domain')
    op.drop_column('consent_records', 'source_url')
