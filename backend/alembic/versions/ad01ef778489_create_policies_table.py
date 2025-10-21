"""create_policies_table

Revision ID: ad01ef778489
Revises: cee9b979953c
Create Date: 2025-10-20 20:15:31.551137

Creates the policies table which stores consent policies defining what data
is collected and for what purposes. Policies are versioned and can be updated.

Schema matches PRD FR-56 (simplified version from migration plan).
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = 'ad01ef778489'
down_revision: Union[str, Sequence[str], None] = 'cee9b979953c'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create policies table."""
    op.create_table(
        'policies',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True,
                  server_default=sa.text('gen_random_uuid()')),
        sa.Column('company_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('version', sa.Integer(), nullable=False),
        sa.Column('purposes', postgresql.ARRAY(sa.Text()), nullable=False),
        sa.Column('data_types', postgresql.ARRAY(sa.Text()), nullable=False),
        sa.Column('retention_period', sa.Text()),
        sa.Column('sharing_info', sa.Text()),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True),
                  server_default=sa.text('NOW()')),
        sa.Column('is_active', sa.Boolean(), server_default=sa.text('TRUE')),
        sa.ForeignKeyConstraint(['company_id'], ['companies.id'], ondelete='CASCADE')
    )


def downgrade() -> None:
    """Drop policies table."""
    op.drop_table('policies')
