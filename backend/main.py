import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from collections import Counter
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from typing import Literal

from fastapi import Depends, FastAPI, Header, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from sqlalchemy import DateTime, ForeignKey, Integer, Numeric, String, Text, create_engine, func, select, text
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship, sessionmaker


DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./mactech.db")
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg://", 1)
elif DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {})
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)
TOKEN_SECRET = os.getenv("ADMIN_TOKEN_SECRET", "")
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "")


class Base(DeclarativeBase):
    pass


class Product(Base):
    __tablename__ = "products"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(180), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    brand: Mapped[str] = mapped_column(String(100), nullable=False)
    price: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False, default=0)
    code: Mapped[str] = mapped_column(String(80), nullable=False, unique=True, index=True)
    badge: Mapped[str | None] = mapped_column(String(80), nullable=True)
    image: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    active: Mapped[bool] = mapped_column(default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


class Inquiry(Base):
    __tablename__ = "inquiries"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(180), nullable=False)
    company: Mapped[str] = mapped_column(String(180), nullable=False)
    email: Mapped[str] = mapped_column(String(254), nullable=False, index=True)
    notes: Mapped[str] = mapped_column(Text, nullable=False, default="")
    status: Mapped[str] = mapped_column(String(30), nullable=False, default="new")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    items: Mapped[list["InquiryItem"]] = relationship(back_populates="inquiry", cascade="all, delete-orphan")


class InquiryItem(Base):
    __tablename__ = "inquiry_items"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    inquiry_id: Mapped[int] = mapped_column(ForeignKey("inquiries.id", ondelete="CASCADE"), nullable=False)
    product_id: Mapped[int | None] = mapped_column(ForeignKey("products.id", ondelete="SET NULL"), nullable=True)
    product_name: Mapped[str] = mapped_column(String(180), nullable=False)
    product_code: Mapped[str] = mapped_column(String(80), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    inquiry: Mapped[Inquiry] = relationship(back_populates="items")


class ProductPayload(BaseModel):
    name: str = Field(min_length=2, max_length=180)
    category: str = Field(min_length=2, max_length=100)
    brand: str = Field(min_length=1, max_length=100)
    price: Decimal = Field(ge=0, max_digits=12, decimal_places=2)
    code: str = Field(min_length=2, max_length=80)
    badge: str | None = Field(default=None, max_length=80)
    image: str = Field(min_length=3, max_length=1_000_000)
    description: str = Field(default="", max_length=5000)
    active: bool = True


class InquiryItemPayload(BaseModel):
    id: int = Field(gt=0)
    quantity: int = Field(ge=1, le=10000)


class InquiryPayload(BaseModel):
    name: str = Field(min_length=2, max_length=180)
    company: str = Field(min_length=1, max_length=180)
    email: EmailStr
    notes: str = Field(default="", max_length=5000)
    items: list[InquiryItemPayload] = Field(default_factory=list, max_length=100)


class LoginPayload(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=300)


class StatusPayload(BaseModel):
    status: Literal["new", "contacted", "quoted", "closed"]


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    category: str
    brand: str
    price: Decimal
    code: str
    badge: str | None
    image: str
    description: str
    active: bool


def get_db():
    with SessionLocal() as session:
        yield session


def product_dict(product: Product):
    return {"id": product.id, "name": product.name, "category": product.category, "brand": product.brand,
            "price": product.price, "code": product.code, "badge": product.badge, "image": product.image,
            "description": product.description, "active": product.active}


def inquiry_dict(inquiry: Inquiry):
    return {"id": inquiry.id, "name": inquiry.name, "company": inquiry.company, "email": inquiry.email,
            "notes": inquiry.notes, "status": inquiry.status,
            "created_at": inquiry.created_at.isoformat() if inquiry.created_at else None,
            "items": [{"product_id": item.product_id, "name": item.product_name, "code": item.product_code,
                       "quantity": item.quantity} for item in inquiry.items]}


def require_admin(authorization: str | None = Header(default=None)):
    if not TOKEN_SECRET:
        raise HTTPException(status_code=503, detail="Admin authentication is not configured")
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Please sign in")
    token = authorization[7:]
    try:
        encoded, signature = token.split(".", 1)
        expected = hmac.new(TOKEN_SECRET.encode(), encoded.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature, expected):
            raise ValueError("signature")
        payload = json.loads(base64.urlsafe_b64decode(encoded + "=" * (-len(encoded) % 4)))
        if payload.get("exp", 0) < time.time() or payload.get("sub") != ADMIN_EMAIL.lower():
            raise ValueError("expired")
        return payload["sub"]
    except Exception:
        raise HTTPException(status_code=401, detail="Session expired. Please sign in again")


app = FastAPI(title="Mactech API", version="1.0.0")
origins = [value.strip() for value in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if value.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=False, allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"], allow_headers=["Authorization", "Content-Type"])


@app.on_event("startup")
def initialize_database():
    Base.metadata.create_all(engine)
    if engine.dialect.name == "postgresql":
        with engine.begin() as connection:
            connection.execute(text("ALTER TABLE products ALTER COLUMN image TYPE TEXT"))
    with SessionLocal() as db:
        if db.scalar(select(Product.id).limit(1)) is None:
            samples = [
                ("Precision Carbide End Mill Set", "Cutting Tools", "NORDEN", 4850, "CT-24018", "BESTSELLER", "photo-1504917595217-d4dc5ebe6122"),
                ("Cordless Impact Driver 18V", "Power Tools", "VOLTEX", 12490, "PT-18042", "POPULAR", "photo-1530124566582-a618bc2615dc"),
                ("Modular Workbench Pro", "Storage Systems", "FORGE", 28750, "SS-92006", None, "photo-1586864387967-d02ef85d93e8"),
                ("Heavy-Duty Roller Conveyor", "Material Handling", "AXION", 36200, "MH-51032", "NEW ARRIVAL", "photo-1581092160562-40aa08e78837"),
                ("Industrial Bonding Compound", "Industrial Adhesives", "BONDWORKS", 1240, "AD-31008", None, "photo-1581092334651-ddf26d9a09d0"),
                ("Impact-Resistant Safety Helmet", "Safety Equipment", "FORTA", 890, "SE-11024", None, "photo-1581092921461-eab62e97a780"),
            ]
            db.add_all([Product(name=name, category=category, brand=brand, price=price, code=code, badge=badge, image=image,
                                description="Product details and availability are confirmed by our team on request.")
                        for name, category, brand, price, code, badge, image in samples])
            db.commit()


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/products", response_model=list[ProductOut])
def list_products(db: Session = Depends(get_db)):
    return db.scalars(select(Product).where(Product.active.is_(True)).order_by(Product.id)).all()


@app.post("/api/inquiries", status_code=201)
def create_inquiry(payload: InquiryPayload, db: Session = Depends(get_db)):
    selected_ids = {item.id for item in payload.items}
    products = {product.id: product for product in db.scalars(select(Product).where(Product.active.is_(True), Product.id.in_(selected_ids))).all()} if selected_ids else {}
    if selected_ids - products.keys():
        raise HTTPException(status_code=422, detail="One or more selected products are unavailable")
    inquiry = Inquiry(name=payload.name.strip(), company=payload.company.strip(), email=str(payload.email).lower(), notes=payload.notes.strip())
    for requested in payload.items:
        product = products[requested.id]
        inquiry.items.append(InquiryItem(product_id=product.id, product_name=product.name, product_code=product.code, quantity=requested.quantity))
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return {"id": inquiry.id, "message": "Your enquiry has been received"}


@app.get("/api/quotations")
def public_quotations(db: Session = Depends(get_db)):
    inquiries = db.scalars(select(Inquiry).order_by(Inquiry.created_at.desc(), Inquiry.id.desc()).limit(100)).all()
    return [{"id": inquiry.id, "name": inquiry.name, "status": inquiry.status,
             "created_at": inquiry.created_at.isoformat() if inquiry.created_at else None,
             "items": [{"name": item.product_name, "code": item.product_code, "quantity": item.quantity}
                       for item in inquiry.items]} for inquiry in inquiries]


@app.post("/api/admin/login")
def login(payload: LoginPayload):
    if not ADMIN_EMAIL or not ADMIN_PASSWORD or not TOKEN_SECRET:
        raise HTTPException(status_code=503, detail="Admin login is not configured")
    if not hmac.compare_digest(payload.email.lower(), ADMIN_EMAIL.lower()) or not hmac.compare_digest(payload.password, ADMIN_PASSWORD):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    encoded = base64.urlsafe_b64encode(json.dumps({"sub": ADMIN_EMAIL.lower(), "exp": int(time.time()) + 60 * 60 * 12}).encode()).decode().rstrip("=")
    signature = hmac.new(TOKEN_SECRET.encode(), encoded.encode(), hashlib.sha256).hexdigest()
    return {"token": encoded + "." + signature, "email": ADMIN_EMAIL.lower()}


@app.get("/api/admin/products", response_model=list[ProductOut], dependencies=[Depends(require_admin)])
def admin_products(db: Session = Depends(get_db)):
    return db.scalars(select(Product).order_by(Product.id.desc())).all()


@app.post("/api/admin/products", response_model=ProductOut, status_code=201, dependencies=[Depends(require_admin)])
def add_product(payload: ProductPayload, db: Session = Depends(get_db)):
    if db.scalar(select(Product).where(Product.code == payload.code.strip())):
        raise HTTPException(status_code=409, detail="That product code is already in use")
    values = payload.model_dump()
    values["code"] = payload.code.strip()
    product = Product(**values)
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@app.put("/api/admin/products/{product_id}", response_model=ProductOut, dependencies=[Depends(require_admin)])
def update_product(product_id: int, payload: ProductPayload, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    duplicate = db.scalar(select(Product).where(Product.code == payload.code.strip(), Product.id != product_id))
    if duplicate:
        raise HTTPException(status_code=409, detail="That product code is already in use")
    for key, value in payload.model_dump().items():
        setattr(product, key, value.strip() if isinstance(value, str) and key != "description" else value)
    db.commit()
    db.refresh(product)
    return product


@app.delete("/api/admin/products/{product_id}", status_code=204, dependencies=[Depends(require_admin)])
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    product.active = False
    db.commit()


@app.get("/api/admin/inquiries", dependencies=[Depends(require_admin)])
def admin_inquiries(db: Session = Depends(get_db)):
    inquiries = db.scalars(select(Inquiry).order_by(Inquiry.created_at.desc(), Inquiry.id.desc())).all()
    return [inquiry_dict(inquiry) for inquiry in inquiries]


@app.get("/api/admin/analytics", dependencies=[Depends(require_admin)])
def admin_analytics(
    start: date | None = Query(default=None),
    end: date | None = Query(default=None),
    db: Session = Depends(get_db),
):
    today = datetime.now(timezone.utc).date()
    end_date = end or today
    start_date = start or end_date - timedelta(days=6)
    if start_date > end_date:
        raise HTTPException(status_code=422, detail="Start date must be on or before end date")

    start_at = datetime.combine(start_date, datetime.min.time(), tzinfo=timezone.utc)
    end_at = datetime.combine(end_date + timedelta(days=1), datetime.min.time(), tzinfo=timezone.utc)
    days = (end_date - start_date).days + 1
    date_keys = [(start_date + timedelta(days=offset)).isoformat() for offset in range(days)]
    daily_counts = dict.fromkeys(date_keys, 0)
    daily_status_counts = {key: {"new": 0, "contacted": 0, "quoted": 0, "closed": 0} for key in date_keys}
    status_counts = dict.fromkeys(["new", "contacted", "quoted", "closed"], 0)
    product_quantities = Counter()
    product_requests = Counter()
    category_quantities = Counter()
    category_requests = Counter()

    products_count = db.scalar(select(func.count()).select_from(Product)) or 0
    active_products_count = db.scalar(select(func.count()).select_from(Product).where(Product.active.is_(True))) or 0
    inquiries = db.scalars(select(Inquiry).where(Inquiry.created_at >= start_at, Inquiry.created_at < end_at)).all()
    companies = set()
    general_inquiry_count = 0
    for inquiry in inquiries:
        companies.add(inquiry.company.strip().casefold())
        if inquiry.status in status_counts:
            status_counts[inquiry.status] += 1
        created_at = inquiry.created_at
        if created_at:
            if created_at.tzinfo is None:
                created_at = created_at.replace(tzinfo=timezone.utc)
            date_key = created_at.astimezone(timezone.utc).date().isoformat()
            if date_key in daily_counts:
                daily_counts[date_key] += 1
                if inquiry.status in daily_status_counts[date_key]:
                    daily_status_counts[date_key][inquiry.status] += 1
        if not inquiry.items:
            general_inquiry_count += 1

    inquiry_ids = [inquiry.id for inquiry in inquiries]
    requested_items = db.scalars(select(InquiryItem).where(InquiryItem.inquiry_id.in_(inquiry_ids))).all() if inquiry_ids else []
    product_categories = {product.id: product.category for product in db.scalars(select(Product)).all()}
    for item in requested_items:
        key = (item.product_name, item.product_code)
        product_quantities[key] += item.quantity
        product_requests[key] += 1
        category = product_categories.get(item.product_id, "Other")
        category_quantities[category] += item.quantity
        category_requests[category] += 1

    daily_inquiries = [
        {"date": key, "label": datetime.strptime(key, "%Y-%m-%d").strftime("%b %d"), "count": daily_counts[key], **daily_status_counts[key]}
        for key in date_keys
    ]

    popular_products = [
        {"name": name, "code": code, "quantity": quantity, "requests": product_requests[(name, code)]}
        for (name, code), quantity in product_quantities.most_common(5)
    ]
    categories = [
        {"category": name, "quantity": quantity, "requests": category_requests[name]}
        for name, quantity in category_quantities.most_common()
    ]
    return {
        "start_date": start_date.isoformat(),
        "end_date": end_date.isoformat(),
        "product_count": products_count,
        "active_product_count": active_products_count,
        "inquiry_count": len(inquiries),
        "new_inquiry_count": status_counts["new"],
        "pending_inquiry_count": status_counts["new"] + status_counts["contacted"],
        "quoted_inquiry_count": status_counts["quoted"],
        "closed_inquiry_count": status_counts["closed"],
        "requested_units": sum(item.quantity for item in requested_items),
        "requested_product_count": len(product_quantities),
        "general_inquiry_count": general_inquiry_count,
        "company_count": len(companies),
        "status_counts": status_counts,
        "daily_inquiries": daily_inquiries,
        "category_counts": categories,
        "popular_products": popular_products,
    }


@app.patch("/api/admin/inquiries/{inquiry_id}", dependencies=[Depends(require_admin)])
def update_inquiry_status(inquiry_id: int, payload: StatusPayload, db: Session = Depends(get_db)):
    inquiry = db.get(Inquiry, inquiry_id)
    if not inquiry:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    inquiry.status = payload.status
    db.commit()
    return inquiry_dict(inquiry)
