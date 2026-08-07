from typing import Optional

from sqlalchemy.orm import Session, joinedload

from app.models.enums import VerificationStatus
from app.models.vendor import Vendor
from app.repositories.base import BaseRepository


class VendorRepository(BaseRepository[Vendor]):
    def __init__(self, db: Session):
        super().__init__(Vendor, db)

    def get_by_user_id(self, user_id: int) -> Optional[Vendor]:
        return self.db.query(Vendor).filter(Vendor.user_id == user_id).first()

    def get_with_relations(self, vendor_id: int) -> Optional[Vendor]:
        return (
            self.db.query(Vendor)
            .options(
                joinedload(Vendor.services),
                joinedload(Vendor.portfolio_images),
            )
            .filter(Vendor.id == vendor_id)
            .first()
        )

    def get_verified(
        self,
        city: Optional[str] = None,
        category_id: Optional[int] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> list[Vendor]:
        query = (
            self.db.query(Vendor)
            .options(joinedload(Vendor.services), joinedload(Vendor.portfolio_images))
            .filter(Vendor.verification_status == VerificationStatus.VERIFIED)
        )
        if city:
            query = query.filter(Vendor.city.ilike(f"%{city}%"))
        if category_id:
            query = query.filter(
                Vendor.services.any(category_id=category_id)  # type: ignore[arg-type]
            )
        return query.order_by(Vendor.rating.desc()).offset(skip).limit(limit).all()

    def count_verified(self, city: Optional[str] = None) -> int:
        query = self.db.query(Vendor).filter(Vendor.verification_status == VerificationStatus.VERIFIED)
        if city:
            query = query.filter(Vendor.city.ilike(f"%{city}%"))
        return query.count()
