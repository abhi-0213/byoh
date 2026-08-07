from typing import Optional

from sqlalchemy.orm import Session

from app.core.exceptions import ForbiddenException, NotFoundException
from app.models.user import User
from app.models.vendor import Vendor
from app.models.vendor_service import VendorService
from app.repositories.vendor_repository import VendorRepository
from app.schemas.vendor import VendorCreate, VendorResponse, VendorServiceResponse, VendorUpdate


class VendorServiceClass:
    def __init__(self, db: Session):
        self.repo = VendorRepository(db)
        self.db = db

    def _to_response(self, vendor: Vendor) -> VendorResponse:
        response = VendorResponse.model_validate(vendor)
        response.services = [
            VendorServiceResponse(
                id=s.id,
                category_id=s.category_id,
                category_name=s.category.name if s.category else None,
            )
            for s in vendor.services
        ]
        return response

    def create_vendor(self, current_user: User, data: VendorCreate) -> VendorResponse:
        existing = self.repo.get_by_user_id(current_user.id)
        if existing:
            raise ForbiddenException("Vendor profile already exists")

        vendor_data = data.model_dump(exclude={"category_ids"})
        vendor = Vendor(user_id=current_user.id, **vendor_data)
        self.db.add(vendor)
        self.db.flush()

        for category_id in data.category_ids:
            self.db.add(VendorService(vendor_id=vendor.id, category_id=category_id))

        self.db.commit()
        self.db.refresh(vendor)
        return self._to_response(self.repo.get_with_relations(vendor.id))  # type: ignore[arg-type]

    def get_vendor(self, vendor_id: int) -> VendorResponse:
        vendor = self.repo.get_with_relations(vendor_id)
        if not vendor:
            raise NotFoundException("Vendor")
        return self._to_response(vendor)

    def list_vendors(
        self,
        city: Optional[str] = None,
        category_id: Optional[int] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> tuple[list[VendorResponse], int]:
        vendors = self.repo.get_verified(city, category_id, skip, limit)
        total = self.repo.count_verified(city)
        return [self._to_response(v) for v in vendors], total

    def update_vendor(
        self, vendor_id: int, current_user: User, data: VendorUpdate
    ) -> VendorResponse:
        vendor = self.repo.get_with_relations(vendor_id)
        if not vendor:
            raise NotFoundException("Vendor")
        if vendor.user_id != current_user.id and current_user.role.value != "admin":
            raise ForbiddenException("Not authorized to update this vendor")

        update_data = data.model_dump(exclude_unset=True, exclude={"category_ids"})
        for field, value in update_data.items():
            setattr(vendor, field, value)

        if data.category_ids is not None:
            vendor.services.clear()
            self.db.flush()
            for category_id in data.category_ids:
                self.db.add(VendorService(vendor_id=vendor.id, category_id=category_id))

        self.db.commit()
        self.db.refresh(vendor)
        return self._to_response(self.repo.get_with_relations(vendor.id))  # type: ignore[arg-type]

    def get_my_vendor_profile(self, current_user: User) -> VendorResponse:
        vendor = self.repo.get_by_user_id(current_user.id)
        if not vendor:
            raise NotFoundException("Vendor profile")
        full = self.repo.get_with_relations(vendor.id)
        return self._to_response(full)  # type: ignore[arg-type]
