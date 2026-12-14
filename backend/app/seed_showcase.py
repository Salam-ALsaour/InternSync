"""Showcase data (CR-15): more companies with open vacancies, and pictures for the demo accounts and organizations.

    python -m app.seed --showcase   allowed in production: the companies, their vacancies, and the pictures. The
                                    new Company Admins get no password, so nobody can sign in with them.
    python -m app.seed --demo       runs this too, with the demo password and five more students who applied.
    python -m app.seed --showcase-logins
                                    gives each showcase Company Admin without a password a new random one and
                                    prints them as JSON, so the team can sign in as every company's manager on the
                                    hosted site (CR-18, CR-19). An account that has a password is left alone.

Rows are matched by commercial registration number, email, or company and title, and left alone when they exist;
a picture is added only where there is none, so the command can run again safely. The pictures are in
seed_data/media and were all drawn for this project: the logos are SVG, the photos and covers are illustrations of
people and places that do not exist, saved as WebP."""
import json
import secrets
from datetime import date, timedelta
from decimal import Decimal
from pathlib import Path

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core import clock, files, images
from app.core.deps import Actor
from app.core.security import hash_password
from app.matching import service as matching
from app.models import (
    College,
    Company,
    Enrollment,
    Major,
    Skill,
    StudentProfile,
    StudentSkill,
    TrainingCycle,
    University,
    User,
    Vacancy,
)
from app.vacancies import service as vacancies

DATA = Path(__file__).parent / "seed_data"
MEDIA = DATA / "media"
CCSIT = "College of Computer Science and Information Technology"
DEMO_CYCLE = "Co-op Fall 2026 (demo)"


def load() -> dict:
    return json.loads((DATA / "showcase.json").read_text(encoding="utf-8"))


def _picture(db: Session, holder, column: str, purpose: str, relative: str | None) -> int:
    """Attach seed_data/media/<relative> when the holder has no picture yet and the file is there."""
    if not relative or getattr(holder, column) is not None:
        return 0
    path = MEDIA / relative
    if not path.is_file():
        return 0
    data = path.read_bytes()
    f = (files.save_bytes(db, data, files.SVG, path.name, purpose, None) if path.suffix == ".svg"
         else images.store(db, data, purpose, None))
    setattr(holder, column, f.id)
    return 1


def _account(db: Session, email: str, role: str, name_en: str, name_ar: str, password: str | None,
             **extra) -> tuple[User, bool]:
    user = db.scalar(select(User).where(func.lower(User.email) == email.lower()))
    if user is not None:
        return user, False
    now = clock.now() if password else None  # without a password the account looks like an open invitation
    status = "verified" if role == "student" or extra.get("is_company_admin") else "not_required"
    user = User(email=email, password_hash=hash_password(password) if password else None, role=role, name_en=name_en,
                name_ar=name_ar, language="ar", email_confirmed_at=now, verification_status=status, consent_at=now,
                **extra)
    db.add(user)
    db.flush()
    return user, True


def _dates() -> dict[str, tuple[date, date]]:
    """Co-op: 12 weeks from a Sunday about four weeks ahead. Summer: 8 weeks from mid-June of the next summer."""
    today = clock.today_riyadh()
    coop = today + timedelta(days=(7 - today.isoweekday()) % 7 + 28)
    june = date(today.year + (today >= date(today.year, 6, 1)), 6, 13)
    summer = june + timedelta(days=(7 - june.isoweekday()) % 7)
    return {"coop": (coop, coop + timedelta(weeks=12, days=-1)),
            "summer": (summer, summer + timedelta(weeks=8, days=-1))}


def _companies(db: Session, data: dict, password: str | None, added: dict) -> dict[str, Company]:
    out = {}
    for c in data["companies"]:
        company = db.scalar(select(Company).where(Company.commercial_reg_no == c["cr"]))
        if company is None:
            if "admin" not in c:  # the demo's own companies are made by seed_demo
                continue
            company = Company(name=c["name"], commercial_reg_no=c["cr"], city=c["city"], website=c.get("website"),
                              status="verified", verified_at=clock.now())
            db.add(company)
            db.flush()
            added["companies"] += 1
        company.industry = company.industry or c["industry"]
        company.about = company.about or c["about"]
        company.website = company.website or c.get("website")
        added["pictures"] += _picture(db, company, "logo_file_id", "logo", c.get("logo"))
        added["pictures"] += _picture(db, company, "cover_file_id", "cover", c.get("cover"))
        if "admin" in c:
            a = c["admin"]
            _account(db, a["email"], "company_supervisor", a["name_en"], a["name_ar"], password,
                     company_id=company.id, is_company_admin=True)
        out[c["name"]] = company
    db.flush()
    return out


def _vacancies(db: Session, data: dict, companies: dict[str, Company], added: dict) -> None:
    majors = {m.name_en: m.id for m in db.scalars(select(Major))}
    skills = {k.name_en: k.id for k in db.scalars(select(Skill))}
    dates = _dates()
    for c in data["companies"]:
        company = companies.get(c["name"])
        admin = company and db.scalar(select(User).where(User.company_id == company.id, User.is_company_admin))
        if not admin or company.status != "verified":
            continue
        for v in c.get("vacancies", []):
            if db.scalar(select(Vacancy.id).where(Vacancy.company_id == company.id, Vacancy.title == v["title"])):
                continue
            start, end = dates[v["type"]]
            vacancies.create(db, Actor(admin, None), {
                "title": v["title"], "city": v.get("city", company.city), "description": v["description"],
                "training_type": v["type"], "training_start": start, "training_end": end,
                "min_gpa": Decimal(v["min_gpa"]) if v.get("min_gpa") else None, "seats": v["seats"],
                "application_deadline": clock.now() + timedelta(days=v["days"]),
                "required_skill_ids": [skills[n] for n in v["required"]],
                "preferred_skill_ids": [skills[n] for n in v.get("preferred", [])],
                "major_ids": [majors[n] for n in v["majors"]], "target_university_ids": [], "publish": True})
            added["vacancies"] += 1


def _students(db: Session, data: dict, password: str, added: dict) -> None:
    """Five more students of the demo cycle, each with confirmed skills and applications waiting for a decision."""
    college = db.scalar(select(College).where(College.name_en == CCSIT))
    cycle = college and db.scalar(select(TrainingCycle).where(TrainingCycle.college_id == college.id,
                                                              TrainingCycle.name == DEMO_CYCLE))
    coordinator = college and db.scalar(select(User).where(User.college_id == college.id, User.role == "coordinator"))
    if cycle is None or coordinator is None:
        return
    majors = {m.name_en: m.id for m in db.scalars(select(Major))}
    skills = {k.name_en: k.id for k in db.scalars(select(Skill))}
    now = clock.now()
    for s in data["students"]:
        student, new = _account(db, s["email"], "student", s["name_en"], s["name_ar"], password,
                                college_id=college.id)
        if not new:
            continue
        db.add(StudentProfile(user_id=student.id, student_number=s["number"], major_id=majors[s["major"]],
                              gpa=Decimal(s["gpa"]), level=8, languages=["Arabic", "English"], skills_confirmed_at=now))
        db.add_all([StudentSkill(student_id=student.id, skill_id=skills[n], source="manual", confirmed_at=now)
                    for n in s["skills"]])
        db.add(Enrollment(cycle_id=cycle.id, student_id=student.id, created_by=coordinator.id))
        db.flush()
        matching.embed_profile(db, student.id)
        for company_name, title in s["apply"]:
            v = db.scalar(select(Vacancy).join(Company, Company.id == Vacancy.company_id)
                          .where(Company.name == company_name, Vacancy.title == title, Vacancy.status == "published",
                                 Vacancy.application_deadline > now))
            if v is not None and not vacancies.eligibility(db, student, v):  # an older database may hold closed ones
                vacancies.apply(db, Actor(student, None), v)
        added["students"] += 1


def seed_showcase(db: Session, password: str | None = None, students: bool = False) -> dict[str, int]:
    """Companies, vacancies, and pictures; with `students`, the five demo students as well (demo data only)."""
    data, added = load(), {"companies": 0, "vacancies": 0, "students": 0, "pictures": 0}
    for name_en, pictures in data["universities"].items():
        uni = db.scalar(select(University).where(University.name_en == name_en))
        if uni is not None:
            added["pictures"] += _picture(db, uni, "logo_file_id", "logo", pictures.get("logo"))
            added["pictures"] += _picture(db, uni, "cover_file_id", "cover", pictures.get("cover"))
    companies = _companies(db, data, password, added)
    _vacancies(db, data, companies, added)
    if students and password:
        _students(db, data, password, added)
    for email, relative in data["photos"].items():
        user = db.scalar(select(User).where(func.lower(User.email) == email))
        if user is not None and user.anonymized_at is None:
            added["pictures"] += _picture(db, user, "photo_file_id", "photo", relative)
    db.flush()
    return added


def showcase_logins(db: Session) -> dict[str, str]:
    """A password for each showcase Company Admin that has none (CR-18, CR-19), as email to password."""
    out: dict[str, str] = {}
    data = json.loads((DATA / "showcase.json").read_text(encoding="utf-8"))
    for c in data["companies"]:
        if "admin" not in c:
            continue
        user = db.scalar(select(User).where(func.lower(User.email) == c["admin"]["email"].lower()))
        if user is None or user.password_hash is not None:
            continue
        password = secrets.token_urlsafe(10)
        now = clock.now()
        user.password_hash = hash_password(password)
        user.email_confirmed_at = user.email_confirmed_at or now
        user.consent_at = user.consent_at or now
        out[user.email] = password
    db.flush()
    return out
