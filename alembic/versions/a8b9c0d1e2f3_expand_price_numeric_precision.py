from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "a8b9c0d1e2f3"
down_revision: Union[str, Sequence[str], None] = "f7a8b9c0d1e2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("DROP MATERIALIZED VIEW IF EXISTS daily_branch_sales_mv CASCADE;")

    op.alter_column(
        "products",
        "cost_price",
        existing_type=sa.Numeric(precision=10, scale=2),
        type_=sa.Numeric(precision=18, scale=2),
        existing_nullable=False,
        existing_server_default=sa.text("0.0"),
    )
    op.alter_column(
        "sale_items",
        "unit_price",
        existing_type=sa.Numeric(precision=10, scale=2),
        type_=sa.Numeric(precision=18, scale=2),
        existing_nullable=False,
    )
    op.alter_column(
        "sale_items",
        "cost_price",
        existing_type=sa.Numeric(precision=10, scale=2),
        type_=sa.Numeric(precision=18, scale=2),
        existing_nullable=False,
        existing_server_default=sa.text("0.0"),
    )

    op.execute("""
        CREATE MATERIALIZED VIEW IF NOT EXISTS daily_branch_sales_mv AS
        SELECT
            CAST(s.sale_date AS DATE) AS sale_date,
            s.branch_id AS branch_id,
            COALESCE(SUM(si.quantity * si.unit_price), 0) AS total_revenue,
            COALESCE(SUM(si.quantity * (si.unit_price - si.cost_price)), 0) AS total_profit,
            COUNT(DISTINCT s.id) AS transaction_count
        FROM sales s
        JOIN sale_items si ON s.id = si.sale_id
        GROUP BY CAST(s.sale_date AS DATE), s.branch_id;
        """)
    op.execute("""
        CREATE UNIQUE INDEX IF NOT EXISTS ix_daily_branch_sales_mv_date_branch
        ON daily_branch_sales_mv (sale_date, branch_id);
        """)


def downgrade() -> None:
    op.execute("DROP MATERIALIZED VIEW IF EXISTS daily_branch_sales_mv CASCADE;")

    op.alter_column(
        "sale_items",
        "cost_price",
        existing_type=sa.Numeric(precision=18, scale=2),
        type_=sa.Numeric(precision=10, scale=2),
        existing_nullable=False,
        existing_server_default=sa.text("0.0"),
    )
    op.alter_column(
        "sale_items",
        "unit_price",
        existing_type=sa.Numeric(precision=18, scale=2),
        type_=sa.Numeric(precision=10, scale=2),
        existing_nullable=False,
    )
    op.alter_column(
        "products",
        "cost_price",
        existing_type=sa.Numeric(precision=18, scale=2),
        type_=sa.Numeric(precision=10, scale=2),
        existing_nullable=False,
        existing_server_default=sa.text("0.0"),
    )

    op.execute("""
        CREATE MATERIALIZED VIEW IF NOT EXISTS daily_branch_sales_mv AS
        SELECT
            CAST(s.sale_date AS DATE) AS sale_date,
            s.branch_id AS branch_id,
            COALESCE(SUM(si.quantity * si.unit_price), 0) AS total_revenue,
            COALESCE(SUM(si.quantity * (si.unit_price - si.cost_price)), 0) AS total_profit,
            COUNT(DISTINCT s.id) AS transaction_count
        FROM sales s
        JOIN sale_items si ON s.id = si.sale_id
        GROUP BY CAST(s.sale_date AS DATE), s.branch_id;
        """)
    op.execute("""
        CREATE UNIQUE INDEX IF NOT EXISTS ix_daily_branch_sales_mv_date_branch
        ON daily_branch_sales_mv (sale_date, branch_id);
        """)
