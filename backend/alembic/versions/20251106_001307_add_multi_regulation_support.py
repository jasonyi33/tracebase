"""add multi-regulation support to policies

Revision ID: 20251106_001307
Revises: ff4e07357a90
Create Date: 2025-11-06 00:13:07.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic
revision = '20251106_001307'
down_revision = 'ff4e07357a90'
branch_labels = None
depends_on = None


def upgrade():
    """add columns and indexes for multi-regulation support"""
    
    # add new columns to policies table
    op.add_column('policies', sa.Column('regulation_type', sa.String(20), nullable=False, server_default='UNSPECIFIED'))
    op.add_column('policies', sa.Column('legal_basis', sa.String(50), nullable=True))
    op.add_column('policies', sa.Column('is_sensitive_data', sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('policies', sa.Column('minimum_consent_age', sa.Integer(), nullable=False, server_default='16'))
    op.add_column('policies', sa.Column('user_rights', postgresql.ARRAY(sa.Text()), nullable=False, server_default="ARRAY['access', 'deletion']::text[]"))
    op.add_column('policies', sa.Column('applicable_jurisdictions', postgresql.ARRAY(sa.Text()), nullable=False, server_default='ARRAY[]::text[]'))
    op.add_column('policies', sa.Column('privacy_notice_url', sa.Text(), nullable=True))
    op.add_column('policies', sa.Column('privacy_contact_email', sa.Text(), nullable=True))
    op.add_column('policies', sa.Column('effective_date', sa.TIMESTAMP(timezone=True), nullable=False, server_default=sa.text('now()')))
    op.add_column('policies', sa.Column('last_reviewed_date', sa.TIMESTAMP(timezone=True), nullable=True))
    op.add_column('policies', sa.Column('gdpr_metadata', postgresql.JSONB(astext_type=sa.Text()), nullable=True))
    op.add_column('policies', sa.Column('ccpa_metadata', postgresql.JSONB(astext_type=sa.Text()), nullable=True))
    op.add_column('policies', sa.Column('lgpd_metadata', postgresql.JSONB(astext_type=sa.Text()), nullable=True))
    op.add_column('policies', sa.Column('pipeda_metadata', postgresql.JSONB(astext_type=sa.Text()), nullable=True))
    op.add_column('policies', sa.Column('compliance_metadata', postgresql.JSONB(astext_type=sa.Text()), nullable=True))
    
    # add check constraint for regulation_type
    op.create_check_constraint(
        'check_regulation_type',
        'policies',
        "regulation_type IN ('GDPR', 'CCPA', 'CPRA', 'LGPD', 'PIPEDA', 'UNSPECIFIED')"
    )
    
    # add check constraint for legal_basis
    op.create_check_constraint(
        'check_legal_basis',
        'policies',
        """legal_basis IS NULL OR legal_basis IN (
            'consent', 'contract', 'legal_obligation', 'vital_interests',
            'public_task', 'legitimate_interests'
        )"""
    )
    
    # create GIN indexes for JSONB columns (for fast querying)
    op.create_index('idx_policies_gdpr_metadata', 'policies', ['gdpr_metadata'], postgresql_using='gin')
    op.create_index('idx_policies_ccpa_metadata', 'policies', ['ccpa_metadata'], postgresql_using='gin')
    op.create_index('idx_policies_lgpd_metadata', 'policies', ['lgpd_metadata'], postgresql_using='gin')
    op.create_index('idx_policies_pipeda_metadata', 'policies', ['pipeda_metadata'], postgresql_using='gin')
    
    # create index on regulation_type for filtering
    op.create_index('idx_policies_regulation_type', 'policies', ['regulation_type'])
    
    # create index on applicable_jurisdictions for array queries
    op.create_index('idx_policies_jurisdictions', 'policies', ['applicable_jurisdictions'], postgresql_using='gin')
    
    print("✓ policies table migration completed successfully!")


def downgrade():
    """remove multi-regulation support columns and indexes"""
    
    # drop indexes
    op.drop_index('idx_policies_jurisdictions', table_name='policies')
    op.drop_index('idx_policies_regulation_type', table_name='policies')
    op.drop_index('idx_policies_pipeda_metadata', table_name='policies')
    op.drop_index('idx_policies_lgpd_metadata', table_name='policies')
    op.drop_index('idx_policies_ccpa_metadata', table_name='policies')
    op.drop_index('idx_policies_gdpr_metadata', table_name='policies')
    
    # drop check constraints
    op.drop_constraint('check_legal_basis', 'policies', type_='check')
    op.drop_constraint('check_regulation_type', 'policies', type_='check')
    
    # drop columns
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
    
    print("✓ rollback completed successfully!")
