from sqlalchemy.orm import Session

from app.core.exceptions import ForbiddenException, NotFoundException
from app.models.booking import Booking
from app.models.enums import BookingStatus
from app.models.user import User
from app.repositories.booking_repository import BookingRepository
from app.repositories.project_repository import ProjectRepository
from app.repositories.vendor_repository import VendorRepository
from app.schemas.booking import BookingCreate, BookingResponse, BookingUpdate


class BookingService:
    def __init__(self, db: Session):
        self.repo = BookingRepository(db)
        self.project_repo = ProjectRepository(db)
        self.vendor_repo = VendorRepository(db)

    def _to_response(self, booking: Booking) -> BookingResponse:
        response = BookingResponse.model_validate(booking)
        if booking.vendor:
            response.vendor_name = booking.vendor.business_name
        if booking.category:
            response.category_name = booking.category.name
        if booking.project:
            response.project_name = booking.project.name
        return response

    def create_booking(self, current_user: User, data: BookingCreate) -> BookingResponse:
        project = self.project_repo.get_by_id(data.project_id)
        if not project or project.owner_id != current_user.id:
            raise ForbiddenException("Invalid project")

        vendor = self.vendor_repo.get_by_id(data.vendor_id)
        if not vendor:
            raise NotFoundException("Vendor")

        booking = Booking(customer_id=current_user.id, **data.model_dump())
        created = self.repo.create(booking)
        full = self.repo.get_by_id(created.id)
        return self._to_response(full)  # type: ignore[arg-type]

    def get_booking(self, booking_id: int, current_user: User) -> BookingResponse:
        booking = self.repo.get_by_id(booking_id)
        if not booking:
            raise NotFoundException("Booking")

        vendor = self.vendor_repo.get_by_user_id(current_user.id)
        is_vendor = vendor and booking.vendor_id == vendor.id
        is_customer = booking.customer_id == current_user.id
        is_admin = current_user.role.value == "admin"

        if not (is_customer or is_vendor or is_admin):
            raise ForbiddenException("Not authorized to view this booking")

        return self._to_response(booking)

    def list_my_bookings(
        self, current_user: User, skip: int = 0, limit: int = 100
    ) -> tuple[list[BookingResponse], int]:
        if current_user.role.value == "vendor":
            vendor = self.vendor_repo.get_by_user_id(current_user.id)
            if not vendor:
                return [], 0
            bookings = self.repo.get_by_vendor(vendor.id, skip, limit)
            total = self.repo.count_by_vendor(vendor.id)
        else:
            bookings = self.repo.get_by_customer(current_user.id, skip, limit)
            total = self.repo.count_by_customer(current_user.id)
        return [self._to_response(b) for b in bookings], total

    def update_booking_status(
        self, booking_id: int, current_user: User, data: BookingUpdate
    ) -> BookingResponse:
        booking = self.repo.get_by_id(booking_id)
        if not booking:
            raise NotFoundException("Booking")

        vendor = self.vendor_repo.get_by_user_id(current_user.id)
        is_vendor = vendor and booking.vendor_id == vendor.id
        is_admin = current_user.role.value == "admin"

        if data.status and data.status != BookingStatus.PENDING:
            if not (is_vendor or is_admin):
                raise ForbiddenException("Only vendor or admin can update booking status")

        if data.status:
            booking.status = data.status
        if data.message is not None:
            booking.message = data.message

        updated = self.repo.update(booking)
        return self._to_response(updated)
