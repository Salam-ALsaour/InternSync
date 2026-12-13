"""one acceptance at a time: an application is withdrawn when the student is accepted elsewhere (CR-18)

Revision ID: 0008
Revises: 0007
Create Date: 2026-12-14 10:00:00
"""
from alembic import op

revision = '0008'
down_revision = '0007'
branch_labels = None
depends_on = None

REASONS = "'student', 'placed_elsewhere', 'vacancy_closed'"


def upgrade() -> None:
    op.drop_constraint(op.f('ck_applications_withdraw_reason'), 'applications', type_='check')
    op.create_check_constraint(op.f('ck_applications_withdraw_reason'), 'applications',
                               f"withdraw_reason IS NULL OR withdraw_reason IN ({REASONS}, 'accepted_elsewhere')")


def downgrade() -> None:
    op.execute("UPDATE applications SET withdraw_reason = 'placed_elsewhere' "
               "WHERE withdraw_reason = 'accepted_elsewhere'")
    op.drop_constraint(op.f('ck_applications_withdraw_reason'), 'applications', type_='check')
    op.create_check_constraint(op.f('ck_applications_withdraw_reason'), 'applications',
                               f"withdraw_reason IS NULL OR withdraw_reason IN ({REASONS})")
