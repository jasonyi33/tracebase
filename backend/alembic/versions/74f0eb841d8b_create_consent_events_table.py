"""create_consent_events_table

Revision ID: 74f0eb841d8b
Revises: ad01ef778489
Create Date: 2025-10-20 20:17:56.606792

Creates the consent_events table which stores all consent actions (granted, revoked, data_deleted).
This is the core table for consent management with blockchain anchoring support.

Includes:
- Foreign keys to companies and policies tables
- CHECK constraint on action column
- JSONB fields for metadata and merkle proofs
- 4 indexes for query optimization

Schema matches PRD FR-55 (simplified version from migration plan).
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '74f0eb841d8b'
down_revision: Union[str, Sequence[str], None] = 'ad01ef778489'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create consent_events table with indexes."""
    # Create table
    op.create_table(
        'consent_events',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True,
                  server_default=sa.text('gen_random_uuid()')),
        sa.Column('user_id', sa.Text(), nullable=False),
        sa.Column('company_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('policy_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('action', sa.Text(), nullable=False),
        sa.Column('timestamp', sa.TIMESTAMP(timezone=True),
                  server_default=sa.text('NOW()')),
        sa.Column('metadata', postgresql.JSONB()),
        sa.Column('blockchain_tx_hash', sa.Text()),
        sa.Column('merkle_root', sa.Text()),
        sa.Column('merkle_proof', postgresql.JSONB()),
        sa.Column('batch_id', postgresql.UUID(as_uuid=True)),
        sa.CheckConstraint("action IN ('granted', 'revoked', 'data_deleted')",
                           name='consent_action_check'),
        sa.ForeignKeyConstraint(['company_id'], ['companies.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['policy_id'], ['policies.id'])
    )

    # Create indexes
    op.create_index('idx_consent_user_company', 'consent_events',
                    ['user_id', 'company_id'])
    op.create_index('idx_consent_company', 'consent_events',
                    ['company_id'])
    op.create_index('idx_consent_timestamp', 'consent_events',
                    ['timestamp'])
    op.create_index('idx_consent_batch', 'consent_events',
                    ['batch_id'],
                    postgresql_where=sa.text('batch_id IS NOT NULL'))


def downgrade() -> None:
    """Drop consent_events table and indexes."""
    # Indexes are dropped automatically with the table
    op.drop_index('idx_consent_batch', table_name='consent_events')
    op.drop_index('idx_consent_timestamp', table_name='consent_events')
    op.drop_index('idx_consent_company', table_name='consent_events')
    op.drop_index('idx_consent_user_company', table_name='consent_events')
    op.drop_table('consent_events')
