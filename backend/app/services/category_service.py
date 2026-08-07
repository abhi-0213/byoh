from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundException
from app.models.category import Category
from app.repositories.category_repository import CategoryRepository
from app.schemas.category import CategoryCreate, CategoryResponse, CategoryUpdate


class CategoryService:
    def __init__(self, db: Session):
        self.repo = CategoryRepository(db)

    def list_categories(self, skip: int = 0, limit: int = 100) -> tuple[list[CategoryResponse], int]:
        categories = self.repo.get_active(skip, limit)
        total = self.repo.count_active()
        return [CategoryResponse.model_validate(c) for c in categories], total

    def get_category(self, category_id: int) -> CategoryResponse:
        category = self.repo.get_by_id(category_id)
        if not category:
            raise NotFoundException("Category")
        return CategoryResponse.model_validate(category)

    def get_by_slug(self, slug: str) -> CategoryResponse:
        category = self.repo.get_by_slug(slug)
        if not category:
            raise NotFoundException("Category")
        return CategoryResponse.model_validate(category)

    def create_category(self, data: CategoryCreate) -> CategoryResponse:
        category = Category(**data.model_dump())
        created = self.repo.create(category)
        return CategoryResponse.model_validate(created)

    def update_category(self, category_id: int, data: CategoryUpdate) -> CategoryResponse:
        category = self.repo.get_by_id(category_id)
        if not category:
            raise NotFoundException("Category")
        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(category, field, value)
        updated = self.repo.update(category)
        return CategoryResponse.model_validate(updated)

    def delete_category(self, category_id: int) -> None:
        category = self.repo.get_by_id(category_id)
        if not category:
            raise NotFoundException("Category")
        category.is_active = False
        self.repo.update(category)
