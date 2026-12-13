"""Where a student is in the training journey (CR-18). The menu, the home page, and the vacancies page follow this one
stage, so a step that is over no longer shows:

    pending       registered; the coordinator of the student's college has not decided yet
    rejected      the coordinator rejected the request (the reason is on the verification page)
    not_enrolled  verified, but not enrolled in an open cycle and no completed training
    searching     enrolled in an open cycle with no placement in it: browse, apply, wait for the companies
    accepted      a company accepted the student; the coordinator confirms the placement next
    in_training   an active placement: reports, attendance, evaluations
    completed     the training is over (the grade is Final): grade, certificate, evaluation of the company
"""
import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core import clock, images
from app.cycles.service import student_open_enrollment
from app.models import (
    Application,
    Certificate,
    College,
    Company,
    Grade,
    Placement,
    TrainingCycle,
    University,
    User,
    Vacancy,
    VerificationRequest,
)

STAGES = ("pending", "rejected", "not_enrolled", "searching", "accepted", "in_training", "completed")


def _active(db: Session, student_id: uuid.UUID) -> Placement | None:
    return db.scalar(select(Placement).where(Placement.student_id == student_id, Placement.status == "active")
                     .order_by(Placement.confirmed_at.desc()))


def _completed(db: Session, student_id: uuid.UUID) -> Placement | None:
    return db.scalar(select(Placement).where(Placement.student_id == student_id, Placement.status == "completed")
                     .order_by(Placement.confirmed_at.desc()))


def _placed_in(db: Session, student_id: uuid.UUID, cycle_id: uuid.UUID) -> bool:
    return db.scalar(select(Placement.id).where(Placement.student_id == student_id, Placement.cycle_id == cycle_id,
                                                Placement.status != "cancelled")) is not None


def _accepted(db: Session, student_id: uuid.UUID) -> Application | None:
    return db.scalar(select(Application).where(Application.student_id == student_id, Application.status == "accepted")
                     .order_by(Application.decided_at.desc()))


def stage(db: Session, user: User) -> str | None:
    """The student's stage; None for the other roles."""
    if user.role != "student":
        return None
    if user.verification_status in ("pending", "rejected"):
        return user.verification_status
    if _active(db, user.id):
        return "in_training"
    if _accepted(db, user.id):
        return "accepted"
    cycle = student_open_enrollment(db, user.id)
    if cycle is not None and not _placed_in(db, user.id, cycle.id):
        return "searching"  # a training finished in a cycle that is still open does not open the search again
    if _completed(db, user.id):
        return "completed"
    return "not_enrolled"


def _ref(u: User | None) -> dict | None:
    return None if u is None else {"id": u.id, "name_en": u.name_en, "name_ar": u.name_ar}


def _placement(db: Session, p: Placement) -> dict:
    v = db.get(Vacancy, p.vacancy_id)
    company = db.get(Company, v.company_id)
    cycle = db.get(TrainingCycle, p.cycle_id)
    return {"id": p.id, "status": p.status, "vacancy_title": v.title, "company_name": company.name,
            "company_logo_url": images.url(company.logo_file_id), "cycle_name": cycle.name,
            "training_start": v.training_start, "training_end": v.training_end,
            "training_over": clock.today_riyadh() > v.training_end,
            "company_supervisor": _ref(db.get(User, p.company_supervisor_id)),
            "academic_supervisor": _ref(db.get(User, p.academic_supervisor_id)),
            **_grade(db, p)}


def _grade(db: Session, p: Placement) -> dict:
    """The status, and the total once it is Final (the student sees no total before)."""
    g = db.scalar(select(Grade).where(Grade.placement_id == p.id))
    return {"grade_status": g.status if g else None, "grade_total": g.total if g and g.status == "final" else None}


def journey(db: Session, user: User) -> dict:
    """The stage with what the home page needs to show it: who decides next, and the training itself."""
    st = stage(db, user)
    college = db.get(College, user.college_id)
    uni = db.get(University, college.university_id)
    coordinator = db.scalar(select(User).where(User.role == "coordinator", User.college_id == college.id,
                                               User.verification_status == "verified", User.is_active))
    cycle = student_open_enrollment(db, user.id)
    out: dict = {"stage": st, "college_en": college.name_en, "college_ar": college.name_ar,
                 "university_en": uni.name_en, "university_ar": uni.name_ar, "coordinator": _ref(coordinator),
                 "cycle": {"id": cycle.id, "name": cycle.name, "type": cycle.type} if cycle else None,
                 "accepted": None, "placement": None, "certificate": None, "no_open_cycle": False}
    if st == "pending":
        request = db.scalar(select(VerificationRequest).where(VerificationRequest.user_id == user.id)
                            .order_by(VerificationRequest.created_at.desc()))
        out["submitted_at"] = request.created_at if request else None
        out["no_open_cycle"] = db.scalar(select(TrainingCycle.id).where(TrainingCycle.college_id == college.id,
                                                                       TrainingCycle.status == "open")) is None
    if st == "accepted":
        a = _accepted(db, user.id)
        v = db.get(Vacancy, a.vacancy_id)
        company = db.get(Company, v.company_id)
        out["accepted"] = {"application_id": a.id, "vacancy_id": v.id, "vacancy_title": v.title,
                           "company_name": company.name, "company_logo_url": images.url(company.logo_file_id),
                           "decided_at": a.decided_at}
    p = _active(db, user.id) if st == "in_training" else _completed(db, user.id) if st == "completed" else None
    if p is not None:
        out["placement"] = _placement(db, p)
        cert = db.scalar(select(Certificate).where(Certificate.placement_id == p.id)
                         .order_by(Certificate.issued_at.desc()))
        if cert is not None:
            out["certificate"] = {"id": cert.id, "code": cert.code, "status": cert.status,
                                  "issued_at": cert.issued_at, "file_id": cert.file_id}
    return out
