"""Seed discovery data: GPS vendors, products, brands for nearby search."""

import math
import re

from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.enums import UserRole, VerificationStatus
from app.models.user import User
from app.models.vendor import Vendor
from app.models.vendor_discovery import (
    Brand,
    Product,
    VendorCertification,
    VendorCompletedProject,
    VendorImage,
    VendorProduct,
)
from app.models.vendor_service import VendorService
from app.services.vendor_discovery_service import compute_smart_score

HYDERABAD_CENTER = (17.385044, 78.486671)

DISCOVERY_VENDORS = [
    {
        "business_name": "DoorCraft Hyderabad",
        "owner_name": "Ravi Kumar",
        "phone": "9848012345",
        "email": "sales@doorcraft-hyd.in",
        "city": "Hyderabad",
        "area": "Madhapur",
        "pin_code": "500081",
        "offset_km": 2.1,
        "categories": ["doors"],
        "price_category": "standard",
        "brands": ["Greenply", "Century Doors"],
        "products": [("Flush Door 7x3", 8500, 12000), ("Main Door Teak", 45000, 85000)],
    },
    {
        "business_name": "Premium Doors & Frames",
        "owner_name": "Anil Reddy",
        "phone": "9848023456",
        "email": "info@premiumdoors.in",
        "city": "Hyderabad",
        "area": "Kukatpally",
        "pin_code": "500072",
        "offset_km": 4.5,
        "categories": ["doors"],
        "price_category": "premium",
        "brands": ["Godrej", "Dorma"],
        "products": [("Designer Main Door", 65000, 120000), ("Bedroom Flush Door", 9500, 14000)],
    },
    {
        "business_name": "WindowWorld UPVC",
        "owner_name": "Srinivas Rao",
        "phone": "9848034567",
        "email": "hello@windowworld.in",
        "city": "Hyderabad",
        "area": "Gachibowli",
        "pin_code": "500032",
        "offset_km": 1.8,
        "categories": ["windows"],
        "price_category": "standard",
        "brands": ["Fenesta", "Prominance"],
        "products": [("UPVC Sliding Window", 12000, 18000), ("UPVC Casement", 14000, 22000)],
    },
    {
        "business_name": "AluGlide Windows",
        "owner_name": "Mohammed Ali",
        "phone": "9848045678",
        "email": "contact@aluglide.in",
        "city": "Hyderabad",
        "area": "Banjara Hills",
        "pin_code": "500034",
        "offset_km": 3.2,
        "categories": ["windows"],
        "price_category": "luxury",
        "brands": ["Schuco", "Aluplast"],
        "products": [("Aluminium Sliding", 18000, 28000), ("Soundproof DGU", 25000, 40000)],
    },
    {
        "business_name": "TileMax Studio",
        "owner_name": "Priya Sharma",
        "phone": "9848056789",
        "email": "studio@tilemax.in",
        "city": "Hyderabad",
        "area": "Secunderabad",
        "pin_code": "500003",
        "offset_km": 5.8,
        "categories": ["flooring"],
        "price_category": "premium",
        "brands": ["Kajaria", "Somany"],
        "products": [("Vitrified 2x2", 45, 85), ("Bathroom Wall Tiles", 35, 65)],
    },
    {
        "business_name": "GraniteHub",
        "owner_name": "Venkat Prasad",
        "phone": "9848067890",
        "email": "orders@granitehub.in",
        "city": "Hyderabad",
        "area": "LB Nagar",
        "pin_code": "500074",
        "offset_km": 6.2,
        "categories": ["flooring"],
        "price_category": "standard",
        "brands": ["Black Galaxy", "Tan Brown"],
        "products": [("Kitchen Granite", 180, 280), ("Staircase Granite", 200, 350)],
    },
    {
        "business_name": "ColorPro Paints",
        "owner_name": "Kiran Mehta",
        "phone": "9848078901",
        "email": "kiran@colorpro.in",
        "city": "Hyderabad",
        "area": "Hitech City",
        "pin_code": "500081",
        "offset_km": 2.5,
        "categories": ["painting"],
        "price_category": "standard",
        "brands": ["Asian Paints", "Berger"],
        "products": [("Interior Royale", 28, 42), ("Exterior Apex", 32, 48)],
    },
    {
        "business_name": "ElectroMart Wiring",
        "owner_name": "Suresh Babu",
        "phone": "9848089012",
        "email": "sales@electromart.in",
        "city": "Hyderabad",
        "area": "Ameerpet",
        "pin_code": "500016",
        "offset_km": 4.0,
        "categories": ["electrical"],
        "price_category": "budget",
        "brands": ["Havells", "Legrand"],
        "products": [("Modular Switches", 120, 350), ("Copper Wire 1.5mm", 45, 65)],
    },
    {
        "business_name": "ModKitchen Experts",
        "owner_name": "Lakshmi Devi",
        "phone": "9848090123",
        "email": "design@modkitchen.in",
        "city": "Hyderabad",
        "area": "Jubilee Hills",
        "pin_code": "500033",
        "offset_km": 3.8,
        "categories": ["kitchen"],
        "price_category": "luxury",
        "brands": ["Hafele", "Hettich"],
        "products": [("L-Shaped Modular Kitchen", 180000, 350000)],
    },
    {
        "business_name": "PlumbPro Solutions",
        "owner_name": "Abdul Rahman",
        "phone": "9848101234",
        "email": "service@plumbpro.in",
        "city": "Hyderabad",
        "area": "Dilsukhnagar",
        "pin_code": "500060",
        "offset_km": 7.1,
        "categories": ["plumbing", "bathrooms"],
        "price_category": "standard",
        "brands": ["Jaquar", "Cera"],
        "products": [("Bathroom Fittings Set", 25000, 55000)],
    },
]


def _offset_coords(base_lat: float, base_lng: float, km: float, index: int) -> tuple[float, float]:
    angle = (index * 137.5) * math.pi / 180
    dlat = (km / 111) * math.cos(angle)
    dlng = (km / (111 * math.cos(math.radians(base_lat)))) * math.sin(angle)
    return round(base_lat + dlat, 6), round(base_lng + dlng, 6)


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def seed_discovery(db: Session) -> None:
    categories = {c.slug: c for c in db.query(Category).all()}
    if not categories:
        return

    brand_cache: dict[str, Brand] = {}
    for vendor_def in DISCOVERY_VENDORS:
        email = vendor_def["email"]
        existing = db.query(Vendor).filter(Vendor.email == email).first()
        if existing:
            vendor = existing
        else:
            user = User(
                clerk_id=f"discovery_{slugify(vendor_def['business_name'])}",
                email=email,
                first_name=vendor_def["owner_name"].split()[0],
                last_name=vendor_def["owner_name"].split()[-1],
                role=UserRole.VENDOR,
            )
            db.add(user)
            db.flush()
            vendor = Vendor(
                user_id=user.id,
                business_name=vendor_def["business_name"],
                owner_name=vendor_def["owner_name"],
                phone=vendor_def["phone"],
                email=email,
                city=vendor_def["city"],
                verification_status=VerificationStatus.VERIFIED,
                years_of_experience=8 + len(vendor_def["business_name"]) % 10,
                areas_served=f"{vendor_def['city']} — {vendor_def['area']}",
                price_range_min=10000,
                price_range_max=500000,
                rating=4.2 + (len(email) % 8) / 10,
                review_count=20 + len(email) % 80,
                bio=f"Trusted {vendor_def['business_name']} — installation & delivery across {vendor_def['area']}.",
            )
            db.add(vendor)
            db.flush()

        idx = DISCOVERY_VENDORS.index(vendor_def)
        lat, lng = _offset_coords(HYDERABAD_CENTER[0], HYDERABAD_CENTER[1], vendor_def["offset_km"], idx)
        vendor.latitude = lat
        vendor.longitude = lng
        vendor.area = vendor_def["area"]
        vendor.pin_code = vendor_def["pin_code"]
        vendor.address = f"{vendor_def['area']}, {vendor_def['city']}, {vendor_def['pin_code']}"
        vendor.price_category = vendor_def["price_category"]
        vendor.google_rating = round(vendor.rating - 0.1, 1)
        vendor.google_review_count = vendor.review_count + 15
        vendor.byoh_rating = vendor.rating
        vendor.installation_available = True
        vendor.delivery_available = vendor_def["price_category"] != "luxury"
        vendor.byoh_orders_count = 12 + idx * 3
        vendor.completed_projects_count = 8 + idx * 2
        vendor.response_time_hours = 4 + idx
        vendor.complaint_rate = 0.02
        vendor.repeat_customer_rate = 0.35 + idx * 0.02
        vendor.warranty_months = 12
        vendor.whatsapp_number = vendor.phone
        vendor.is_featured = idx < 3
        vendor.brands_sold = vendor_def["brands"]
        vendor.data_source = "byoh"
        vendor.cover_image_url = "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800"
        vendor.store_hours = {
            "monday": "9:00-19:00",
            "tuesday": "9:00-19:00",
            "wednesday": "9:00-19:00",
            "thursday": "9:00-19:00",
            "friday": "9:00-19:00",
            "saturday": "9:00-18:00",
        }
        vendor.is_open_override = True
        vendor.byoh_smart_score = compute_smart_score(vendor).overall

        for slug in vendor_def["categories"]:
            cat = categories.get(slug)
            if cat and not db.query(VendorService).filter(
                VendorService.vendor_id == vendor.id, VendorService.category_id == cat.id
            ).first():
                db.add(VendorService(vendor_id=vendor.id, category_id=cat.id))

        if not vendor.discovery_images:
            db.add(
                VendorImage(
                    vendor_id=vendor.id,
                    image_url="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800",
                    caption="Showroom",
                    image_type="store",
                )
            )
            db.add(
                VendorImage(
                    vendor_id=vendor.id,
                    image_url="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
                    caption="Recent project",
                    image_type="project",
                )
            )

        if not vendor.completed_projects:
            db.add(
                VendorCompletedProject(
                    vendor_id=vendor.id,
                    title=f"Residential project — {vendor_def['area']}",
                    description="Complete supply and installation for independent villa.",
                    location=vendor_def["area"],
                    image_url="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
                    completed_year=2024,
                )
            )

        if not vendor.certifications:
            db.add(VendorCertification(vendor_id=vendor.id, name="GST Registered", issuer="Government of India"))

        primary_cat_slug = vendor_def["categories"][0]
        cat = categories.get(primary_cat_slug)
        if cat:
            for prod_name, pmin, pmax in vendor_def.get("products", []):
                prod_slug = slugify(prod_name)
                product = db.query(Product).filter(Product.slug == prod_slug, Product.category_id == cat.id).first()
                if not product:
                    brand_name = vendor_def["brands"][0] if vendor_def["brands"] else "Generic"
                    brand = brand_cache.get(brand_name)
                    if not brand:
                        brand = db.query(Brand).filter(Brand.slug == slugify(brand_name)).first()
                        if not brand:
                            brand = Brand(name=brand_name.strip(), slug=slugify(brand_name))
                            db.add(brand)
                            db.flush()
                        brand_cache[brand_name] = brand
                    product = Product(
                        category_id=cat.id,
                        brand_id=brand.id,
                        name=prod_name,
                        slug=prod_slug,
                        description=f"Quality {prod_name} for Indian homes.",
                        image_url="https://images.unsplash.com/photo-1615876234686-2fd845a3d4e2?w=800",
                        price_tier=vendor_def["price_category"],
                        price_hint_min=pmin,
                        price_hint_max=pmax,
                        data_source="byoh",
                    )
                    db.add(product)
                    db.flush()

                if not db.query(VendorProduct).filter(
                    VendorProduct.vendor_id == vendor.id, VendorProduct.product_id == product.id
                ).first():
                    db.add(
                        VendorProduct(
                            vendor_id=vendor.id,
                            product_id=product.id,
                            price_min=pmin,
                            price_max=pmax,
                            availability="within_week" if idx % 2 else "tomorrow",
                        )
                    )

    db.commit()
