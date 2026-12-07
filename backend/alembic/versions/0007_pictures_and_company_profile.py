"""pictures and the company profile: profile photos, logos and covers, the company's industry and about (CR-15)

Revision ID: 0007
Revises: 0006
Create Date: 2026-12-07 20:00:00
"""
import sqlalchemy as sa

from alembic import op

revision = '0007'
down_revision = '0006'
branch_labels = None
depends_on = None

PURPOSES = ("'cv', 'report_document', 'report_attachment', 'verification_document', 'export', 'certificate'")
PICTURES = (("users", "photo_file_id"), ("companies", "logo_file_id"), ("companies", "cover_file_id"),
            ("universities", "logo_file_id"), ("universities", "cover_file_id"))
INDUSTRIES = ("technology", "data_ai", "cybersecurity", "telecom", "energy", "manufacturing", "logistics",
              "healthcare", "finance", "consulting", "retail", "government", "education", "construction")


def upgrade() -> None:
    op.drop_constraint(op.f('ck_files_purpose'), 'files', type_='check')
    op.create_check_constraint(op.f('ck_files_purpose'), 'files',
                               f"purpose IN ({PURPOSES}, 'photo', 'logo', 'cover')")
    for table, column in PICTURES:
        op.add_column(table, sa.Column(column, sa.UUID(), nullable=True))
        op.create_foreign_key(op.f(f'fk_{table}_{column}_files'), table, 'files', [column], ['id'])
    op.add_column('companies', sa.Column('industry', sa.Text(), nullable=True))
    op.add_column('companies', sa.Column('about', sa.Text(), nullable=True))
    op.create_check_constraint(op.f('ck_companies_industry'), 'companies',
                               f"industry IS NULL OR industry IN {INDUSTRIES}")
    op.create_check_constraint(op.f('ck_companies_about'), 'companies', "about IS NULL OR length(about) <= 1500")


def downgrade() -> None:
    op.drop_constraint(op.f('ck_companies_about'), 'companies', type_='check')
    op.drop_constraint(op.f('ck_companies_industry'), 'companies', type_='check')
    op.drop_column('companies', 'about')
    op.drop_column('companies', 'industry')
    for table, column in reversed(PICTURES):
        op.drop_constraint(op.f(f'fk_{table}_{column}_files'), table, type_='foreignkey')
        op.drop_column(table, column)
    op.execute("DELETE FROM files WHERE purpose IN ('photo', 'logo', 'cover')")
    op.drop_constraint(op.f('ck_files_purpose'), 'files', type_='check')
    op.create_check_constraint(op.f('ck_files_purpose'), 'files', f"purpose IN ({PURPOSES})")
