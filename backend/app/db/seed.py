"""Seed categories and sample vendors for BYOH MVP."""

import re

from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.enums import UserRole, VerificationStatus
from app.models.portfolio_image import PortfolioImage
from app.models.user import User
from app.models.vendor import Vendor
from app.models.vendor_service import VendorService

CATEGORIES = [
    # --- Planning & approvals (BricknBolt: plot → design → approval) ---
    ("Architectural Design", "Floor plans, elevations, setbacks, and Vastu-friendly layouts by licensed architects.", "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800", 80000, 500000),
    ("Structural Engineering", "RCC frame design, foundation specs, column/beam/slab drawings, and load calculations.", "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800", 50000, 400000),
    ("Building Approvals", "Building plan sanction, municipal permits, NOCs, and approval documentation.", "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800", 15000, 150000),
    ("Soil Testing", "Geotechnical soil test and foundation suitability report before construction starts.", "https://images.unsplash.com/photo-1581094271901-8022db4b0139?w=800", 8000, 35000),
    # --- Site & civil structure (excavation → foundation → RCC → brickwork) ---
    ("Site Preparation", "Site clearing, layout marking, centreline marking, and temporary fencing.", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800", 20000, 120000),
    ("Foundation & RCC", "Excavation, footings, plinth, columns, beams, slabs, and staircase structure.", "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800", 800000, 5000000),
    ("Brickwork & Plastering", "Wall construction (brick/block), lintels, internal and external plastering.", "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=800", 200000, 1500000),
    ("Anti-Termite Treatment", "Pre-construction anti-termite treatment at plinth and foundation stage.", "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800", 8000, 40000),
    # --- MEP rough-in & wet areas ---
    ("Electrical", "Complete electrical wiring, conduits, fixtures, earthing, and smart home integration.", "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800", 80000, 400000),
    ("Plumbing", "Water supply, drainage rough-in, sanitary lines, and pressure/leakage testing.", "https://images.unsplash.com/photo-1607472586893-a8844c4ab0b0?w=800", 60000, 350000),
    ("Waterproofing", "Terrace, bathroom, balcony, plinth, and sunken slab waterproofing with ponding test.", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800", 20000, 150000),
    # --- Finishing & interiors ---
    ("Flooring", "Floor base prep, vitrified/marble/wood flooring, skirting, and grouting.", "https://images.unsplash.com/photo-1615876234686-2fd845a3d4e2?w=800", 50000, 300000),
    ("Painting", "Putty, primer, interior paint coats, and touch-ups after plaster curing.", "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=800", 20000, 150000),
    ("Exterior Paint", "Weather-resistant exterior painting, texture coats, and railing paint.", "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800", 30000, 200000),
    ("False Ceiling", "Gypsum, POP, and designer false ceiling work.", "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800", 25000, 180000),
    ("Doors", "Main door, bedroom, and bathroom door supply and installation with hardware.", "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800", 30000, 200000),
    ("Windows", "UPVC, aluminium, and wooden windows with sealing and water protection.", "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800", 50000, 350000),
    ("Kitchen", "Modular kitchen design, fabrication, dado tiles, sink, and installation.", "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800", 150000, 800000),
    ("Wardrobes", "Custom wardrobe and storage solutions for every room.", "https://images.unsplash.com/photo-1595428774223-ef52624120e2?w=800", 40000, 250000),
    ("Bathrooms", "Sanitaryware, taps, mixers, bathroom tiles, and complete bathroom renovation.", "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=800", 80000, 500000),
    ("Lighting", "Ambient, task, and accent lighting design and fixture installation.", "https://images.unsplash.com/photo-1524485470661-2261e2a4b2d6?w=800", 15000, 120000),
    ("Railings & Staircase", "Internal staircase finishing, MS/SS railings, and balustrade work.", "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800", 30000, 250000),
    ("Interior Design", "Complete interior design, space planning, and finish selection.", "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800", 100000, 1000000),
    # --- External works & utilities ---
    ("Compound Wall & Gate", "Boundary wall, main gate, and entry pillar construction.", "https://images.unsplash.com/photo-1600047509807-ba8f99d2d455?w=800", 80000, 400000),
    ("Borewell & Water Tank", "Borewell drilling, sump, overhead tank, and water supply setup.", "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800", 25000, 200000),
    ("Septic & Drainage", "Septic tank, soak pit, and external drainage line work.", "https://images.unsplash.com/photo-1607472586893-a8844c4ab0b0?w=800", 40000, 250000),
    ("Landscaping", "Garden design, lawn, and outdoor living spaces.", "https://images.unsplash.com/photo-1558904541-efa843a96f01?w=800", 30000, 300000),
    ("Solar", "Solar panel installation and energy solutions.", "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800", 100000, 600000),
    # --- Smart, security & handover ---
    ("CCTV", "Security camera installation and monitoring systems.", "https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800", 10000, 80000),
    ("Home Automation", "Smart home systems for lighting, climate, and security.", "https://images.unsplash.com/photo-1558002038-1055907df827?w=800", 50000, 400000),
    ("Quality Inspection", "Stage-wise quality checks, snag list audit, and pre-handover inspection.", "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800", 10000, 80000),
    ("Cleaning", "Post-construction deep cleaning before handover.", "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800", 5000, 50000),
]

SAMPLE_VENDORS = [
    {
        "business_name": "Elite Interiors Mumbai",
        "owner_name": "Rajesh Kumar",
        "phone": "9876543210",
        "email": "rajesh@eliteinteriors.in",
        "city": "Mumbai",
        "years_of_experience": 12,
        "areas_served": "Mumbai, Thane, Navi Mumbai",
        "price_range_min": 50000,
        "price_range_max": 500000,
        "rating": 4.8,
        "review_count": 47,
        "categories": ["interior-design", "kitchen", "wardrobes"],
    },
    {
        "business_name": "PowerPro Electricals",
        "owner_name": "Amit Sharma",
        "phone": "9876543211",
        "email": "amit@powerpro.in",
        "city": "Delhi",
        "years_of_experience": 8,
        "areas_served": "Delhi NCR",
        "price_range_min": 30000,
        "price_range_max": 300000,
        "rating": 4.6,
        "review_count": 32,
        "categories": ["electrical", "lighting", "home-automation"],
    },
    {
        "business_name": "AquaFlow Plumbing",
        "owner_name": "Suresh Patel",
        "phone": "9876543212",
        "email": "suresh@aquaflow.in",
        "city": "Bangalore",
        "years_of_experience": 15,
        "areas_served": "Bangalore, Mysore",
        "price_range_min": 25000,
        "price_range_max": 250000,
        "rating": 4.9,
        "review_count": 56,
        "categories": ["plumbing", "bathrooms", "waterproofing"],
    },
]


def slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def seed_categories(db: Session) -> None:
    existing_slugs = {c.slug for c in db.query(Category).all()}
    added = False
    for name, desc, image, cost_min, cost_max in CATEGORIES:
        slug = slugify(name)
        if slug in existing_slugs:
            continue
        db.add(
            Category(
                name=name,
                slug=slug,
                description=desc,
                hero_image=image,
                estimated_cost_min=cost_min,
                estimated_cost_max=cost_max,
            )
        )
        added = True
    if added:
        db.commit()


def seed_vendors(db: Session) -> None:
    if db.query(Vendor).count() > 0:
        return

    categories = {c.slug: c.id for c in db.query(Category).all()}

    for i, vendor_data in enumerate(SAMPLE_VENDORS):
        user = User(
            clerk_id=f"vendor_seed_{i}",
            email=vendor_data["email"],
            first_name=vendor_data["owner_name"].split()[0],
            last_name=vendor_data["owner_name"].split()[-1],
            role=UserRole.VENDOR,
        )
        db.add(user)
        db.flush()

        category_slugs = vendor_data.pop("categories")
        vendor = Vendor(
            user_id=user.id,
            verification_status=VerificationStatus.VERIFIED,
            bio=f"Trusted {vendor_data['business_name']} serving {vendor_data['areas_served']}.",
            **vendor_data,
        )
        db.add(vendor)
        db.flush()

        for slug in category_slugs:
            if slug in categories:
                db.add(VendorService(vendor_id=vendor.id, category_id=categories[slug]))

        db.add(
            PortfolioImage(
                vendor_id=vendor.id,
                image_url="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800",
                caption="Recent project showcase",
            )
        )

    db.commit()


def run_seed(db: Session) -> None:
    seed_categories(db)
    seed_vendors(db)
    print("Seed data loaded successfully.")
