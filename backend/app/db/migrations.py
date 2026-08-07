"""Runtime schema patches for existing databases without Alembic."""

from sqlalchemy import inspect, text

from app.core.config import get_settings
from app.db.session import engine

settings = get_settings()


def ensure_project_columns() -> None:
    insp = inspect(engine)
    if "projects" not in insp.get_table_names():
        return
    cols = {c["name"] for c in insp.get_columns("projects")}
    with engine.begin() as conn:
        if "project_scope" not in cols:
            conn.execute(
                text("ALTER TABLE projects ADD COLUMN project_scope VARCHAR(20) DEFAULT 'full_build'")
            )
        budget_col = next((c for c in insp.get_columns("projects") if c["name"] == "budget"), None)
        if budget_col and not budget_col.get("nullable", True):
            if str(settings.DATABASE_URL).startswith("sqlite"):
                conn.execute(text("ALTER TABLE projects ADD COLUMN budget_new REAL"))
                conn.execute(text("UPDATE projects SET budget_new = budget"))
                conn.execute(text("ALTER TABLE projects DROP COLUMN budget"))
                conn.execute(text("ALTER TABLE projects RENAME COLUMN budget_new TO budget"))
            else:
                conn.execute(text("ALTER TABLE projects ALTER COLUMN budget DROP NOT NULL"))
        if "scope_data" not in cols:
            if str(settings.DATABASE_URL).startswith("sqlite"):
                conn.execute(text("ALTER TABLE projects ADD COLUMN scope_data JSON"))
            else:
                conn.execute(text("ALTER TABLE projects ADD COLUMN scope_data JSONB"))
        if "maintenance_mode" not in cols:
            if str(settings.DATABASE_URL).startswith("sqlite"):
                conn.execute(text("ALTER TABLE projects ADD COLUMN maintenance_mode BOOLEAN DEFAULT 0"))
            else:
                conn.execute(text("ALTER TABLE projects ADD COLUMN maintenance_mode BOOLEAN DEFAULT FALSE"))


def ensure_vendor_discovery_columns() -> None:
    insp = inspect(engine)
    if "vendors" not in insp.get_table_names():
        return
    cols = {c["name"] for c in insp.get_columns("vendors")}
    is_sqlite = str(settings.DATABASE_URL).startswith("sqlite")
    bool_true = "1" if is_sqlite else "TRUE"
    bool_false = "0" if is_sqlite else "FALSE"
    json_type = "JSON" if is_sqlite else "JSONB"
    float_type = "REAL" if is_sqlite else "DOUBLE PRECISION"
    additions = [
        ("latitude", float_type),
        ("longitude", float_type),
        ("address", "VARCHAR(500) DEFAULT ''"),
        ("area", "VARCHAR(120) DEFAULT ''"),
        ("pin_code", "VARCHAR(10) DEFAULT ''"),
        ("cover_image_url", "VARCHAR(500)"),
        ("google_rating", float_type),
        ("google_review_count", "INTEGER DEFAULT 0"),
        ("byoh_rating", f"{float_type} DEFAULT 0"),
        ("byoh_smart_score", f"{float_type} DEFAULT 0"),
        ("price_category", "VARCHAR(20) DEFAULT 'standard'"),
        ("installation_available", f"BOOLEAN DEFAULT {bool_true}"),
        ("delivery_available", f"BOOLEAN DEFAULT {bool_false}"),
        ("byoh_orders_count", "INTEGER DEFAULT 0"),
        ("completed_projects_count", "INTEGER DEFAULT 0"),
        ("response_time_hours", f"{float_type} DEFAULT 24"),
        ("complaint_rate", f"{float_type} DEFAULT 0"),
        ("repeat_customer_rate", f"{float_type} DEFAULT 0"),
        ("warranty_months", "INTEGER DEFAULT 12"),
        ("whatsapp_number", "VARCHAR(20)"),
        ("is_featured", f"BOOLEAN DEFAULT {bool_false}"),
        ("data_source", "VARCHAR(30) DEFAULT 'byoh'"),
        ("is_open_override", "BOOLEAN"),
    ]
    with engine.begin() as conn:
        for name, col_type in additions:
            if name not in cols:
                conn.execute(text(f"ALTER TABLE vendors ADD COLUMN {name} {col_type}"))
        if "store_hours" not in cols:
            conn.execute(text(f"ALTER TABLE vendors ADD COLUMN store_hours {json_type}"))
        if "brands_sold" not in cols:
            conn.execute(text(f"ALTER TABLE vendors ADD COLUMN brands_sold {json_type}"))


def run_runtime_migrations() -> None:
    ensure_project_columns()
    ensure_vendor_discovery_columns()
