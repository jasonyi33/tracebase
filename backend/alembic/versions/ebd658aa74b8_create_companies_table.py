"""create_companies_table

Revision ID: ebd658aa74b8
Revises:
Create Date: 2025-10-20 20:13:18.027531

Creates the companies table which stores information about companies using Tracebase.
This is the base table that other tables reference via foreign keys.

Schema matches PRD FR-57 (simplified version from migration plan).
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = 'ebd658aa74b8'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create companies table."""
    op.create_table(
        'companies',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True,
                  server_default=sa.text('gen_random_uuid()')),
        sa.Column('name', sa.Text(), nullable=False),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True),
                  server_default=sa.text('NOW()')),
        sa.Column('updated_at', sa.TIMESTAMP(timezone=True),
                  server_default=sa.text('NOW()'))
    )


def downgrade() -> None:
    """Drop companies table."""
    op.drop_table('companies')
