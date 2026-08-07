from sqlalchemy.orm import Session

from app.models.review import Review
from app.repositories.base import BaseRepository


class ReviewRepository(BaseRepository[Review]):
    def __init__(self, db: Session):
        super().__init__(Review, db)

    def get_by_vendor(self, vendor_id: int, skip: int = 0, limit: int = 100) -> list[Review]:
        return (
            self.db.query(Review)
            .filter(Review.vendor_id == vendor_id)
            .order_by(Review.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def count_by_vendor(self, vendor_id: int) -> int:
        return self.db.query(Review).filter(Review.vendor_id == vendor_id).count()

    def get_average_rating(self, vendor_id: int) -> float:
        from sqlalchemy import func

        result = (
            self.db.query(func.avg(Review.rating))
            .filter(Review.vendor_id == vendor_id)
            .scalar()
        )
        return float(result or 0)
