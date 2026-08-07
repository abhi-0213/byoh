from typing import Optional

from sqlalchemy.orm import Session, joinedload

from app.models.booking import Booking
from app.repositories.base import BaseRepository


class BookingRepository(BaseRepository[Booking]):
    def __init__(self, db: Session):
        super().__init__(Booking, db)

    def get_by_customer(self, customer_id: int, skip: int = 0, limit: int = 100) -> list[Booking]:
        return (
            self.db.query(Booking)
            .options(joinedload(Booking.vendor), joinedload(Booking.category), joinedload(Booking.project))
            .filter(Booking.customer_id == customer_id)
            .order_by(Booking.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def get_by_vendor(self, vendor_id: int, skip: int = 0, limit: int = 100) -> list[Booking]:
        return (
            self.db.query(Booking)
            .options(joinedload(Booking.customer), joinedload(Booking.category), joinedload(Booking.project))
            .filter(Booking.vendor_id == vendor_id)
            .order_by(Booking.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def get_by_project(self, project_id: int) -> list[Booking]:
        return self.db.query(Booking).filter(Booking.project_id == project_id).all()

    def count_by_customer(self, customer_id: int) -> int:
        return self.db.query(Booking).filter(Booking.customer_id == customer_id).count()

    def count_by_vendor(self, vendor_id: int) -> int:
        return self.db.query(Booking).filter(Booking.vendor_id == vendor_id).count()
