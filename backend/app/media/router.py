"""API 3.21 – Pictures (CR-15): profile photos, and the logos and covers of companies and universities.

A picture is served without sign-in, by an address that cannot be guessed; the API gives that address only with
the records the caller may see. Every signed-in user sets their own photo; the Company Admin sets the logo and the
cover of the company; the Platform Admin sets those of any company and of the universities."""
import uuid

from fastapi import APIRouter, Depends, File, UploadFile
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.auth import service as auth_service
from app.auth.schemas import MeOut
from app.core import audit, files, images
from app.core.common import get_or_404
from app.core.db import get_db
from app.core.deps import Actor, auth
from app.core.errors import not_found
from app.models import Company, StoredFile, University, User
from app.orgs import schemas as s
from app.orgs import service as orgs

router = APIRouter(tags=["media"])
PICTURES = ("photo", "logo", "cover")
# A picture never runs code, even when opened on its own (the logos of the demo data are SVG). Another origin may
# show it, for the deployment whose web app and API have different addresses.
HEADERS = {"X-Content-Type-Options": "nosniff", "Content-Disposition": "inline",
           "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
           "Cross-Origin-Resource-Policy": "cross-origin"}


@router.get("/media/{file_id}")
def media(file_id: uuid.UUID, db: Session = Depends(get_db)):
    f = db.get(StoredFile, file_id)
    if f is None or f.purpose not in PICTURES or f.purged_at is not None:
        raise not_found()
    try:
        data = files.storage().read(f.storage_key)
    except OSError as exc:
        raise not_found() from exc
    scope = "private" if f.purpose == "photo" else "public"  # a new picture always gets a new address
    return Response(content=data, media_type=f.mime_type,
                    headers={**HEADERS, "Cache-Control": f"{scope}, max-age=31536000, immutable"})


def _replace(db: Session, holder, column: str, purpose: str, upload: UploadFile | None, uploader: User) -> dict:
    """Store the new picture (or none), delete the one it replaces, and return the change for the audit log."""
    old = getattr(holder, column)
    new = images.store(db, files.read_upload(upload, images.MAX_MB), purpose, uploader).id if upload else None
    setattr(holder, column, new)
    images.discard(db, old)
    return {purpose: "updated" if new else "removed"}


# ---------------------------------------------------------------- my photo
def _my_photo(db: Session, actor: Actor, upload: UploadFile | None) -> dict:
    user = db.merge(actor.user)
    change = _replace(db, user, "photo_file_id", "photo", upload, user)
    audit.record(db, user, "update", "user", user.id, student_id=user.id if user.role == "student" else None,
                 college_id=user.college_id, company_id=user.company_id, new=change)
    db.commit()
    return auth_service.me(db, user)


@router.put("/me/photo", response_model=MeOut)
def put_my_photo(file: UploadFile = File(...), actor: Actor = Depends(auth(unverified=True)),
                 db: Session = Depends(get_db)):
    return _my_photo(db, actor, file)


@router.delete("/me/photo", response_model=MeOut)
def delete_my_photo(actor: Actor = Depends(auth(unverified=True)), db: Session = Depends(get_db)):
    return _my_photo(db, actor, None)


# ---------------------------------------------------------------- company logo and cover
def _company_picture(db: Session, actor: Actor, company_id: uuid.UUID, purpose: str,
                     upload: UploadFile | None) -> dict:
    orgs.ensure_company_access(actor, company_id)
    company = get_or_404(db, Company, company_id)
    change = _replace(db, company, f"{purpose}_file_id", purpose, upload, actor.user)
    audit.record(db, actor.user, "update", "company", company.id, company_id=company.id, new=change)
    db.commit()
    return orgs.company_out(db, company)


@router.put("/companies/{company_id}/logo", response_model=s.CompanyOut)
def put_company_logo(company_id: uuid.UUID, file: UploadFile = File(...), actor: Actor = Depends(auth("ca", "pa")),
                     db: Session = Depends(get_db)):
    return _company_picture(db, actor, company_id, "logo", file)


@router.delete("/companies/{company_id}/logo", response_model=s.CompanyOut)
def delete_company_logo(company_id: uuid.UUID, actor: Actor = Depends(auth("ca", "pa")),
                        db: Session = Depends(get_db)):
    return _company_picture(db, actor, company_id, "logo", None)


@router.put("/companies/{company_id}/cover", response_model=s.CompanyOut)
def put_company_cover(company_id: uuid.UUID, file: UploadFile = File(...),
                      actor: Actor = Depends(auth("ca", "pa")), db: Session = Depends(get_db)):
    return _company_picture(db, actor, company_id, "cover", file)


@router.delete("/companies/{company_id}/cover", response_model=s.CompanyOut)
def delete_company_cover(company_id: uuid.UUID, actor: Actor = Depends(auth("ca", "pa")),
                         db: Session = Depends(get_db)):
    return _company_picture(db, actor, company_id, "cover", None)


# ---------------------------------------------------------------- university logo and cover
def _university_picture(db: Session, actor: Actor, university_id: uuid.UUID, purpose: str,
                        upload: UploadFile | None) -> dict:
    uni = get_or_404(db, University, university_id)
    change = _replace(db, uni, f"{purpose}_file_id", purpose, upload, actor.user)
    audit.record(db, actor.user, "update", "university", uni.id, new=change)
    db.commit()
    return orgs.university_out(db, uni, active_colleges_only=False)


@router.put("/universities/{university_id}/logo", response_model=s.UniversityOut)
def put_university_logo(university_id: uuid.UUID, file: UploadFile = File(...), actor: Actor = Depends(auth("pa")),
                        db: Session = Depends(get_db)):
    return _university_picture(db, actor, university_id, "logo", file)


@router.delete("/universities/{university_id}/logo", response_model=s.UniversityOut)
def delete_university_logo(university_id: uuid.UUID, actor: Actor = Depends(auth("pa")),
                           db: Session = Depends(get_db)):
    return _university_picture(db, actor, university_id, "logo", None)


@router.put("/universities/{university_id}/cover", response_model=s.UniversityOut)
def put_university_cover(university_id: uuid.UUID, file: UploadFile = File(...),
                         actor: Actor = Depends(auth("pa")), db: Session = Depends(get_db)):
    return _university_picture(db, actor, university_id, "cover", file)


@router.delete("/universities/{university_id}/cover", response_model=s.UniversityOut)
def delete_university_cover(university_id: uuid.UUID, actor: Actor = Depends(auth("pa")),
                            db: Session = Depends(get_db)):
    return _university_picture(db, actor, university_id, "cover", None)
