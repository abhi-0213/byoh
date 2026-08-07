from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundException
from app.models.review import Review
from app.models.user import User
from app.repositories.review_repository import ReviewRepository
from app.repositories.vendor_repository import VendorRepository
from app.schemas.review import ReviewCreate, ReviewResponse


class ReviewService:
    def __init__(self, db: Session):
        self.repo = ReviewRepository(db)
        self.vendor_repo = VendorRepository(db)

    def create_review(self, current_user: User, data: ReviewCreate) -> ReviewResponse:
        vendor = self.vendor_repo.get_by_id(data.vendor_id)
        if not vendor:
            raise NotFoundException("Vendor")

        review = Review(customer_id=current_user.id, **data.model_dump())
        created = self.repo.create(review)

        avg_rating = self.repo.get_average_rating(vendor.id)
        count = self.repo.count_by_vendor(vendor.id)
        vendor.rating = round(avg_rating, 1)
        vendor.review_count = count
        self.vendor_repo.update(vendor)

        response = ReviewResponse.model_validate(created)
        response.customer_name = f"{current_user.first_name or ''} {current_user.last_name or ''}".strip()
        return response

    def list_vendor_reviews(
        self, vendor_id: int, skip: int = 0, limit: int = 100
    ) -> tuple[list[ReviewResponse], int]:
        reviews = self.repo.get_by_vendor(vendor_id, skip, limit)
        total = self.repo.count_by_vendor(vendor_id)
        return [ReviewResponse.model_validate(r) for r in reviews], total
