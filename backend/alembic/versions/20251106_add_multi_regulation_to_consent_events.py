"""add multi-regulation support to consent_events

Revision ID: 20251106_consent_reg
Revises: 20251106_policies_reg
Create Date: 2025-11-06 00:01:00.000000

Adds multi-regulation support to consent_events table:
- regulation_context array column for tracking which regulations consent satisfies
- user_jurisdiction column for storing detected user location
- consent_mechanism column with CHECK constraint
- JSONB columns for detailed consent data (granular_permissions, consent_evidence, withdrawal_info)
- Verification flags (age_verified, identity_verified)
- CCPA-specific fields (global_privacy_control_honored, do_not_sell_status, limit_sensitive_use_status)
- GIN indexes for JSONB columns and array fields
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '20251106_consent_reg'
down_revision: Union[str, Sequence[str], None] = '20251106_policies_reg'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add multi-regulation support columns to consent_events table."""

    # Add regulation context and jurisdiction columns
    op.add_column('consent_events', sa.Column('regulation_context',
                  postgresql.ARRAY(sa.Text()),
                  nullable=False, server_default='ARRAY[]::text[]'))
    op.add_column('consent_events', sa.Column('user_jurisdiction',
                  sa.VARCHAR(10), nullable=True))

    # Add consent mechanism column with default
    op.add_column('consent_events', sa.Column('consent_mechanism',
                  sa.VARCHAR(50), nullable=False, server_default='explicit_opt_in'))

    # Add JSONB columns for detailed consent data
    op.add_column('consent_events', sa.Column('granular_permissions',
                  postgresql.JSONB(), nullable=True))
    op.add_column('consent_events', sa.Column('consent_evidence',
                  postgresql.JSONB(), nullable=True))
    op.add_column('consent_events', sa.Column('withdrawal_info',
                  postgresql.JSONB(), nullable=True))
    op.add_column('consent_events', sa.Column('verification_metadata',
                  postgresql.JSONB(), nullable=True))

    # Add verification flags
    op.add_column('consent_events', sa.Column('age_verified',
                  sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('consent_events', sa.Column('identity_verified',
                  sa.Boolean(), nullable=False, server_default='false'))

    # Add timestamp for notice provision
    op.add_column('consent_events', sa.Column('notice_provided_at',
                  sa.TIMESTAMP(timezone=True), nullable=True))

    # Add CCPA-specific fields
    op.add_column('consent_events', sa.Column('global_privacy_control_honored',
                  sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('consent_events', sa.Column('do_not_sell_status',
                  sa.Boolean(), nullable=True))
    op.add_column('consent_events', sa.Column('limit_sensitive_use_status',
                  sa.Boolean(), nullable=True))

    # Add check constraint for consent_mechanism
    op.create_check_constraint(
        'check_consent_mechanism',
        'consent_events',
        """consent_mechanism IN ('explicit_opt_in', 'implied_consent', 'notice_only',
                                 'opt_out_honored', 'parental_consent')"""
    )

    # Create indexes for query performance

    # Index on user_jurisdiction for filtering by location
    op.create_index('idx_consent_events_jurisdiction', 'consent_events',
                    ['user_jurisdiction'])

    # GIN index on regulation_context array for querying which regulations consent satisfies
    op.create_index('idx_consent_events_regulation_context', 'consent_events',
                    ['regulation_context'], postgresql_using='gin')

    # GIN indexes on JSONB columns for fast querying
    op.create_index('idx_consent_events_granular_permissions', 'consent_events',
                    ['granular_permissions'], postgresql_using='gin')
    op.create_index('idx_consent_events_consent_evidence', 'consent_events',
                    ['consent_evidence'], postgresql_using='gin')


def downgrade() -> None:
    """Remove multi-regulation support columns from consent_events table."""

    # Drop indexes first
    op.drop_index('idx_consent_events_consent_evidence', table_name='consent_events')
    op.drop_index('idx_consent_events_granular_permissions', table_name='consent_events')
    op.drop_index('idx_consent_events_regulation_context', table_name='consent_events')
    op.drop_index('idx_consent_events_jurisdiction', table_name='consent_events')

    # Drop check constraint
    op.drop_constraint('check_consent_mechanism', 'consent_events', type_='check')

    # Drop columns
    op.drop_column('consent_events', 'limit_sensitive_use_status')
    op.drop_column('consent_events', 'do_not_sell_status')
    op.drop_column('consent_events', 'global_privacy_control_honored')
    op.drop_column('consent_events', 'notice_provided_at')
    op.drop_column('consent_events', 'identity_verified')
    op.drop_column('consent_events', 'age_verified')
    op.drop_column('consent_events', 'verification_metadata')
    op.drop_column('consent_events', 'withdrawal_info')
    op.drop_column('consent_events', 'consent_evidence')
    op.drop_column('consent_events', 'granular_permissions')
    op.drop_column('consent_events', 'consent_mechanism')
    op.drop_column('consent_events', 'user_jurisdiction')
    op.drop_column('consent_events', 'regulation_context')
