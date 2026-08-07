from sqlalchemy.orm import Session

from app.core.exceptions import ForbiddenException, NotFoundException
from app.models.project import Project
from app.models.project_category import ProjectCategory
from app.models.user import User
from app.repositories.booking_repository import BookingRepository
from app.repositories.project_repository import ProjectRepository
from app.schemas.project import (
    ProjectCategoryItem,
    ProjectCreate,
    ProjectDashboardResponse,
    ProjectResponse,
    ProjectUpdate,
)


class ProjectService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = ProjectRepository(db)
        self.booking_repo = BookingRepository(db)

    def _sync_categories(self, project_id: int, category_ids: list[int]) -> None:
        self.db.query(ProjectCategory).filter(ProjectCategory.project_id == project_id).delete()
        for category_id in category_ids:
            self.db.add(
                ProjectCategory(
                    project_id=project_id,
                    category_id=category_id,
                    status="planned",
                )
            )

    def _category_items(self, project: Project) -> list[ProjectCategoryItem]:
        items = []
        for pc in project.project_categories:
            if pc.category:
                items.append(
                    ProjectCategoryItem(
                        id=pc.id,
                        category_id=pc.category_id,
                        name=pc.category.name,
                        slug=pc.category.slug,
                        status=pc.status,
                    )
                )
        return items

    def create_project(self, current_user: User, data: ProjectCreate) -> ProjectResponse:
        project = Project(
            owner_id=current_user.id,
            **data.model_dump(exclude={"category_ids", "scope_data"}),
            scope_data=data.scope_data,
        )
        created = self.repo.create(project)
        if data.category_ids:
            self._sync_categories(created.id, data.category_ids)
            self.db.commit()
            self.db.refresh(created)
        from app.services.roadmap_service import generate_roadmap

        generate_roadmap(self.db, created)
        return ProjectResponse.model_validate(created)

    def get_project(self, project_id: int, current_user: User) -> ProjectResponse:
        project = self.repo.get_by_id(project_id)
        if not project:
            raise NotFoundException("Project")
        if project.owner_id != current_user.id and current_user.role.value != "admin":
            raise ForbiddenException("Not authorized to view this project")
        return ProjectResponse.model_validate(project)

    def get_dashboard(self, project_id: int, current_user: User) -> ProjectDashboardResponse:
        project = self.repo.get_by_id(project_id)
        if not project:
            raise NotFoundException("Project")
        if project.owner_id != current_user.id and current_user.role.value != "admin":
            raise ForbiddenException("Not authorized to view this project")

        bookings = self.booking_repo.get_by_project(project_id)
        categories = self._category_items(project)
        base = ProjectResponse.model_validate(project)

        category_names = [c.name for c in categories]
        upcoming = [
            f"Get quotes for {category_names[0]}" if category_names else "Select services for your home",
            "Review vendor quotes",
            "Schedule site inspection",
        ]

        return ProjectDashboardResponse(
            **base.model_dump(),
            categories_count=len(categories),
            categories=categories,
            bookings_count=len(bookings),
            recent_activities=[
                f"Project '{project.name}' created",
                f"Construction stage: {project.construction_stage.value}",
                *( [f"Services planned: {', '.join(category_names[:4])}{'…' if len(category_names) > 4 else ''}"] if category_names else [] ),
            ],
            upcoming_tasks=upcoming[:4],
        )

    def list_projects(
        self, current_user: User, skip: int = 0, limit: int = 100
    ) -> tuple[list[ProjectResponse], int]:
        if current_user.role.value == "admin":
            projects = self.repo.get_all(skip, limit)
            total = self.repo.count()
        else:
            projects = self.repo.get_by_owner(current_user.id, skip, limit)
            total = self.repo.count_by_owner(current_user.id)
        return [ProjectResponse.model_validate(p) for p in projects], total

    def update_project(
        self, project_id: int, current_user: User, data: ProjectUpdate
    ) -> ProjectResponse:
        project = self.repo.get_by_id(project_id)
        if not project:
            raise NotFoundException("Project")
        if project.owner_id != current_user.id and current_user.role.value != "admin":
            raise ForbiddenException("Not authorized to update this project")
        update_data = data.model_dump(exclude_unset=True, exclude={"category_ids"})
        for field, value in update_data.items():
            setattr(project, field, value)
        if data.category_ids is not None:
            self._sync_categories(project_id, data.category_ids)
        updated = self.repo.update(project)
        return ProjectResponse.model_validate(updated)

    def delete_project(self, project_id: int, current_user: User) -> None:
        project = self.repo.get_by_id(project_id)
        if not project:
            raise NotFoundException("Project")
        if project.owner_id != current_user.id and current_user.role.value != "admin":
            raise ForbiddenException("Not authorized to delete this project")
        from app.models.booking import Booking

        self.db.query(Booking).filter(Booking.project_id == project_id).delete()
        self.repo.delete(project)
