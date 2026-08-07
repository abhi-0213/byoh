from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundException
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserCreate, UserResponse, UserUpdate


class UserService:
    def __init__(self, db: Session):
        self.repo = UserRepository(db)

    def get_user(self, user_id: int) -> UserResponse:
        user = self.repo.get_by_id(user_id)
        if not user:
            raise NotFoundException("User")
        return UserResponse.model_validate(user)

    def get_current_profile(self, current_user: User) -> UserResponse:
        return UserResponse.model_validate(current_user)

    def update_profile(self, current_user: User, data: UserUpdate) -> UserResponse:
        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(current_user, field, value)
        updated = self.repo.update(current_user)
        return UserResponse.model_validate(updated)

    def list_users(self, skip: int = 0, limit: int = 100) -> tuple[list[UserResponse], int]:
        users = self.repo.get_all(skip, limit)
        total = self.repo.count()
        return [UserResponse.model_validate(u) for u in users], total

    def create_user(self, data: UserCreate) -> UserResponse:
        existing = self.repo.get_by_clerk_id(data.clerk_id)
        if existing:
            return UserResponse.model_validate(existing)
        user = User(**data.model_dump())
        created = self.repo.create(user)
        return UserResponse.model_validate(created)

    def deactivate_user(self, user_id: int) -> UserResponse:
        user = self.repo.get_by_id(user_id)
        if not user:
            raise NotFoundException("User")
        user.is_active = False
        updated = self.repo.update(user)
        return UserResponse.model_validate(updated)
