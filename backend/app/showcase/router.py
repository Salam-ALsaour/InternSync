"""API 3.22 – The public showcase (CR-15): what the landing page shows before anyone signs in.

Only public facts: totals, the verified companies with their logos, the active universities, and the latest open
vacancies (title, company, city, type, deadline). Nothing about any student or staff member. A vacancy for chosen
universities is seen only by their students (FR-VAC-02), so the page neither lists nor counts it."""
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import exists, func, select
from sqlalchemy.orm import Session

from app.core import clock, images
from app.core.db import get_db
from app.models import Company, University, User, Vacancy, VacancyUniversity

router = APIRouter(tags=["showcase"])
LATEST, COMPANIES = 9, 12


class ShowcaseVacancy(BaseModel):
    id: uuid.UUID
    title: str
    company_name: str
    company_logo_url: str | None
    company_industry: str | None
    city: str
    training_type: str
    application_deadline: datetime
    seats: int


class ShowcaseCompany(BaseModel):
    id: uuid.UUID
    name: str
    city: str
    industry: str | None
    logo_url: str | None
    cover_url: str | None
    open_vacancies: int


class ShowcaseUniversity(BaseModel):
    id: uuid.UUID
    name_en: str
    name_ar: str
    logo_url: str | None
    cover_url: str | None


class Totals(BaseModel):
    universities: int
    companies: int
    open_vacancies: int
    students: int


class Showcase(BaseModel):
    totals: Totals
    vacancies: list[ShowcaseVacancy]
    companies: list[ShowcaseCompany]
    universities: list[ShowcaseUniversity]


@router.get("/public/showcase", response_model=Showcase)
def showcase(db: Session = Depends(get_db)):
    open_now = (Vacancy.status == "published", Vacancy.application_deadline > clock.now(),
                Company.status == "verified",
                ~exists().where(VacancyUniversity.vacancy_id == Vacancy.id))  # open to every university
    counts = dict(db.execute(select(Vacancy.company_id, func.count()).join(Company, Company.id == Vacancy.company_id)
                             .where(*open_now).group_by(Vacancy.company_id)).all())
    latest = db.execute(select(Vacancy, Company).join(Company, Company.id == Vacancy.company_id).where(*open_now)
                        .order_by(Vacancy.published_at.desc().nulls_last(), Vacancy.title).limit(LATEST)).all()
    companies = sorted(db.scalars(select(Company).where(Company.status == "verified")),
                       key=lambda c: (-counts.get(c.id, 0), c.logo_file_id is None, c.name))[:COMPANIES]
    universities = db.scalars(select(University).where(University.is_active).order_by(University.name_en)).all()
    students = db.scalar(select(func.count()).select_from(User).where(
        User.role == "student", User.verification_status == "verified", User.is_active,
        User.anonymized_at.is_(None))) or 0
    verified = db.scalar(select(func.count()).select_from(Company).where(Company.status == "verified")) or 0
    return {
        "totals": {"universities": len(universities), "companies": verified, "open_vacancies": sum(counts.values()),
                   "students": students},
        "vacancies": [{"id": v.id, "title": v.title, "company_name": c.name,
                       "company_logo_url": images.url(c.logo_file_id), "company_industry": c.industry,
                       "city": v.city, "training_type": v.training_type,
                       "application_deadline": v.application_deadline, "seats": v.seats} for v, c in latest],
        "companies": [{"id": c.id, "name": c.name, "city": c.city, "industry": c.industry,
                       "logo_url": images.url(c.logo_file_id), "cover_url": images.url(c.cover_file_id),
                       "open_vacancies": counts.get(c.id, 0)} for c in companies],
        "universities": [{"id": u.id, "name_en": u.name_en, "name_ar": u.name_ar,
                          "logo_url": images.url(u.logo_file_id), "cover_url": images.url(u.cover_file_id)}
                         for u in universities],
    }
