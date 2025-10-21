"""create_api_keys_table

Revision ID: cee9b979953c
Revises: ebd658aa74b8
Create Date: 2025-10-20 20:14:32.461574

Creates the api_keys table which stores API authentication keys for companies.
Includes foreign key relationship to companies table with CASCADE delete.

Schema matches PRD FR-58 (simplified version from migration plan).
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = 'cee9b979953c'
down_revision: Union[str, Sequence[str], None] = 'ebd658aa74b8'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create api_keys table."""
    op.create_table(
        'api_keys',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True,
                  server_default=sa.text('gen_random_uuid()')),
        sa.Column('company_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('key_hash', sa.Text(), nullable=False),
        sa.Column('name', sa.Text()),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True),
                  server_default=sa.text('NOW()')),
        sa.Column('last_used_at', sa.TIMESTAMP(timezone=True)),
        sa.ForeignKeyConstraint(['company_id'], ['companies.id'], ondelete='CASCADE')
    )


def downgrade() -> None:
    """Drop api_keys table."""
    op.drop_table('api_keys')
