from typing import Optional

from sqlalchemy.orm import Session

from app.models.category import Category
from app.repositories.base import BaseRepository


class CategoryRepository(BaseRepository[Category]):
    def __init__(self, db: Session):
        super().__init__(Category, db)

    def get_by_slug(self, slug: str) -> Optional[Category]:
        return self.db.query(Category).filter(Category.slug == slug).first()

    def get_by_ids(self, ids: list[int]) -> list[Category]:
        if not ids:
            return []
        return self.db.query(Category).filter(Category.id.in_(ids)).all()

    def get_active(self, skip: int = 0, limit: int = 100) -> list[Category]:
        return (
            self.db.query(Category)
            .filter(Category.is_active.is_(True))
            .order_by(Category.name)
            .offset(skip)
            .limit(limit)
            .all()
        )

    def count_active(self) -> int:
        return self.db.query(Category).filter(Category.is_active.is_(True)).count()
