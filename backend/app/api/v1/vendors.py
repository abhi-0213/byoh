from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user, require_vendor
from app.db.session import get_db
from app.models.user import User
from app.schemas.vendor import VendorCreate, VendorListResponse, VendorResponse, VendorUpdate
from app.services.vendor_service import VendorServiceClass

router = APIRouter(prefix="/vendors", tags=["vendors"])


@router.get("", response_model=VendorListResponse)
def list_vendors(
    city: Optional[str] = None,
    category_id: Optional[int] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(get_db),
):
    items, total = VendorServiceClass(db).list_vendors(city, category_id, skip, limit)
    return VendorListResponse(items=items, total=total)


@router.get("/me", response_model=VendorResponse)
def get_my_vendor_profile(
    current_user: User = Depends(require_vendor),
    db: Session = Depends(get_db),
):
    return VendorServiceClass(db).get_my_vendor_profile(current_user)


@router.get("/{vendor_id}", response_model=VendorResponse)
def get_vendor(vendor_id: int, db: Session = Depends(get_db)):
    return VendorServiceClass(db).get_vendor(vendor_id)


@router.post("", response_model=VendorResponse, status_code=201)
def create_vendor(
    data: VendorCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return VendorServiceClass(db).create_vendor(current_user, data)


@router.patch("/{vendor_id}", response_model=VendorResponse)
def update_vendor(
    vendor_id: int,
    data: VendorUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return VendorServiceClass(db).update_vendor(vendor_id, current_user, data)
