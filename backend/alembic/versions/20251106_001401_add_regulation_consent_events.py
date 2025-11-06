"""add regulation support to consent_events

Revision ID: 20251106_001401
Revises: 20251106_001307
Create Date: 2025-11-06 00:14:01.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic
revision = '20251106_001401'
down_revision = '20251106_001307'
branch_labels = None
depends_on = None


def upgrade():
    """add regulation support columns to consent_events table"""
    
    # add new columns to consent_events table
    op.add_column('consent_events', sa.Column('regulation_context', postgresql.ARRAY(sa.Text()), nullable=False, server_default='ARRAY[]::text[]'))
    op.add_column('consent_events', sa.Column('user_jurisdiction', sa.String(10), nullable=True))
    op.add_column('consent_events', sa.Column('consent_mechanism', sa.String(50), nullable=False, server_default='explicit_opt_in'))
    op.add_column('consent_events', sa.Column('granular_permissions', postgresql.JSONB(astext_type=sa.Text()), nullable=True))
    op.add_column('consent_events', sa.Column('consent_evidence', postgresql.JSONB(astext_type=sa.Text()), nullable=True))
    op.add_column('consent_events', sa.Column('withdrawal_info', postgresql.JSONB(astext_type=sa.Text()), nullable=True))
    op.add_column('consent_events', sa.Column('age_verified', sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('consent_events', sa.Column('identity_verified', sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('consent_events', sa.Column('verification_metadata', postgresql.JSONB(astext_type=sa.Text()), nullable=True))
    op.add_column('consent_events', sa.Column('notice_provided_at', sa.TIMESTAMP(timezone=True), nullable=True))
    op.add_column('consent_events', sa.Column('global_privacy_control_honored', sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('consent_events', sa.Column('do_not_sell_status', sa.Boolean(), nullable=True))
    op.add_column('consent_events', sa.Column('limit_sensitive_use_status', sa.Boolean(), nullable=True))
    
    # add check constraint for consent_mechanism
    op.create_check_constraint(
        'check_consent_mechanism',
        'consent_events',
        """consent_mechanism IN (
            'explicit_opt_in', 'implicit_opt_in', 'opt_out', 'notice_only',
            'express_consent', 'implied_consent'
        )"""
    )
    
    # create GIN indexes for JSONB columns
    op.create_index('idx_consent_events_granular_permissions', 'consent_events', ['granular_permissions'], postgresql_using='gin')
    op.create_index('idx_consent_events_consent_evidence', 'consent_events', ['consent_evidence'], postgresql_using='gin')
    
    # create index on user_jurisdiction
    op.create_index('idx_consent_events_jurisdiction', 'consent_events', ['user_jurisdiction'])
    
    # create index on regulation_context array
    op.create_index('idx_consent_events_regulation_context', 'consent_events', ['regulation_context'], postgresql_using='gin')
    
    print("✓ consent_events table migration completed successfully!")


def downgrade():
    """remove regulation support columns and indexes"""
    
    # drop indexes
    op.drop_index('idx_consent_events_regulation_context', table_name='consent_events')
    op.drop_index('idx_consent_events_jurisdiction', table_name='consent_events')
    op.drop_index('idx_consent_events_consent_evidence', table_name='consent_events')
    op.drop_index('idx_consent_events_granular_permissions', table_name='consent_events')
    
    # drop check constraint
    op.drop_constraint('check_consent_mechanism', 'consent_events', type_='check')
    
    # drop columns
    op.drop_column('consent_events', 'limit_sensitive_use_status')
    op.drop_column('consent_events', 'do_not_sell_status')
    op.drop_column('consent_events', 'global_privacy_control_honored')
    op.drop_column('consent_events', 'notice_provided_at')
    op.drop_column('consent_events', 'verification_metadata')
    op.drop_column('consent_events', 'identity_verified')
    op.drop_column('consent_events', 'age_verified')
    op.drop_column('consent_events', 'withdrawal_info')
    op.drop_column('consent_events', 'consent_evidence')
    op.drop_column('consent_events', 'granular_permissions')
    op.drop_column('consent_events', 'consent_mechanism')
    op.drop_column('consent_events', 'user_jurisdiction')
    op.drop_column('consent_events', 'regulation_context')
    
    print("✓ rollback completed successfully!")
