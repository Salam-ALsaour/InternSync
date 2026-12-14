"""Pictures and the public showcase (CR-15). An upload is saved again as a WebP of the size its place needs and is
served by an address that cannot be guessed; replacing or removing it deletes the old one; only the owner or the
organization's admin changes it; the landing page data holds public facts only; the showcase seed is safe in
production and can run again."""
import io
import json
import uuid
from datetime import timedelta

import pytest
from PIL import Image
from sqlalchemy import select

from app.core import clock, files, images
from app.core.errors import ApiError
from app.models import AuditEntry, Company, University, User
from app.seed import seed_reference
from app.seed_showcase import load, seed_showcase, showcase_logins
from tests.factories import pdf

API = "/api/v1"


def picture(size=(800, 600), color=(14, 124, 112), fmt="PNG", mode="RGB", **save) -> bytes:
    buf = io.BytesIO()
    Image.new(mode, size, color).save(buf, fmt, **save)
    return buf.getvalue()


def put(client, path: str, h: dict, data: bytes, name="picture.png", mime="image/png"):
    return client.put(f"{API}{path}", headers=h, files={"file": (name, data, mime)})


def ok(r, status=200):
    assert r.status_code == status, r.text
    return r.json()


def served(client, url: str):
    r = client.get(url)  # no sign-in: the address itself is the permission
    assert r.status_code == 200, r.text
    return r, Image.open(io.BytesIO(r.content))


# ---------------------------------------------------------------- unit: re-encoding
def test_unit_pictures_are_saved_as_webp_of_their_size():
    photo = Image.open(io.BytesIO(images.process(picture((1200, 800)), "photo")))
    assert (photo.format, photo.size) == ("WEBP", (512, 512))  # cropped to a square
    cover = Image.open(io.BytesIO(images.process(picture((3200, 900)), "cover")))
    assert cover.size == (1600, 450)  # fitted, never cropped
    logo = Image.open(io.BytesIO(images.process(picture((300, 100), (14, 124, 112, 255), mode="RGBA"), "logo")))
    assert logo.size == (512, 512) and logo.mode == "RGBA"
    assert logo.getpixel((5, 5))[3] == 0 and logo.getpixel((256, 256))[3] == 255  # centred on a clear square


def test_unit_metadata_never_leaves_the_server():
    exif = Image.Exif()
    exif[0x010F] = "SecretCameraMaker"  # Make
    exif[0x0131] = "SecretSoftware"  # Software
    data = picture(fmt="JPEG", exif=exif.tobytes())
    assert b"SecretCameraMaker" in data
    out = images.process(data, "photo")
    assert b"SecretCameraMaker" not in out and b"SecretSoftware" not in out
    assert not Image.open(io.BytesIO(out)).info.get("exif")


def test_unit_only_png_jpeg_and_webp_are_accepted(monkeypatch):
    svg = b'<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
    for data in (picture(fmt="GIF"), svg, pdf("not a picture"), b"plain text"):
        with pytest.raises(ApiError) as e:
            images.process(data, "photo")
        assert (e.value.status, e.value.code) == (415, "UNSUPPORTED_FILE_TYPE")
    assert images.process(picture(fmt="WEBP"), "photo")  # WebP and JPEG are fine too
    assert images.process(picture(fmt="JPEG"), "cover")
    monkeypatch.setattr(images, "MAX_PIXELS", 100)  # a picture too big to decode is refused before decoding
    with pytest.raises(ApiError) as e:
        images.process(picture((20, 20)), "photo")
    assert (e.value.status, e.value.code) == (413, "FILE_TOO_LARGE")


# ---------------------------------------------------------------- my photo
def test_my_photo_is_served_replaced_and_removed(client, w, f, db):
    h = w.h(w.stA)
    first = ok(put(client, "/me/photo", h, picture()))["photo_url"]
    assert first.startswith(f"{API}/media/")
    r, img = served(client, first)
    assert r.headers["content-type"] == "image/webp" and img.size == (512, 512)
    assert r.headers["x-content-type-options"] == "nosniff"
    assert "sandbox" in r.headers["content-security-policy"]
    assert r.headers["cache-control"].startswith("private")  # a person's photo is not kept by shared caches
    assert ok(client.get(f"{API}/me", headers=h))["photo_url"] == first
    assert ok(client.get(f"{API}/students/me/profile", headers=h))["photo_url"] == first

    second = ok(put(client, "/me/photo", h, picture(color=(200, 30, 30))))["photo_url"]
    assert second != first and client.get(first).status_code == 404  # a new address; the old picture is deleted
    assert ok(client.delete(f"{API}/me/photo", headers=h))["photo_url"] is None
    assert client.get(second).status_code == 404
    changes = db.scalars(select(AuditEntry.new_value).where(AuditEntry.entity_type == "user",
                                                            AuditEntry.entity_id == str(w.stA.id))
                         .order_by(AuditEntry.id)).all()
    assert changes == [{"photo": "updated"}, {"photo": "updated"}, {"photo": "removed"}]


def test_photo_upload_refuses_other_files(client, w):
    h = w.h(w.cs1)
    assert put(client, "/me/photo", h, pdf("cv"), "cv.pdf", "application/pdf").status_code == 415
    assert put(client, "/me/photo", h, b"0" * (images.MAX_MB * 1024 * 1024 + 1)).status_code == 413
    assert put(client, "/me/photo", h, picture()).status_code == 200  # every role sets its own photo


def test_applicants_show_the_student_photo(client, w, f):
    url = ok(put(client, "/me/photo", w.h(w.stA), picture()))["photo_url"]
    f.application(w.stA, w.vac)
    f.commit()
    rows = ok(client.get(f"{API}/vacancies/{w.vac.id}/applications", headers=w.h(w.cs1)))
    items = rows["items"] if isinstance(rows, dict) else rows
    assert [a["student_photo_url"] for a in items] == [url]


# ---------------------------------------------------------------- company and university pictures
def test_company_admin_sets_logo_and_cover(client, w, f):
    ca = w.h(w.ca1)
    c = ok(put(client, f"/companies/{w.co1.id}/logo", ca, picture((300, 120), (14, 124, 112, 255), mode="RGBA")))
    logo = c["logo_url"]
    assert logo and c["cover_url"] is None
    r, img = served(client, logo)
    assert img.size == (512, 512) and r.headers["cache-control"].startswith("public")
    c = ok(put(client, f"/companies/{w.co1.id}/cover", ca, picture((2000, 1000))))
    assert served(client, c["cover_url"])[1].size == (1600, 800)

    # students see the logo with the vacancy; the company profile shows both pictures
    listing = ok(client.get(f"{API}/vacancies", headers=w.h(w.stA)))["items"]
    assert {v["company_logo_url"] for v in listing} == {logo}
    assert ok(client.get(f"{API}/companies/{w.co1.id}", headers=w.h(w.cs1)))["cover_url"] == c["cover_url"]

    # another company's admin and a supervisor cannot change it; the Platform Admin can remove it
    assert put(client, f"/companies/{w.co1.id}/logo", w.h(w.ca2), picture()).status_code == 403
    assert put(client, f"/companies/{w.co1.id}/logo", w.h(w.cs1), picture()).status_code == 403
    assert ok(client.delete(f"{API}/companies/{w.co1.id}/logo", headers=w.h(w.pa)))["logo_url"] is None
    assert client.get(logo).status_code == 404


def test_platform_admin_sets_university_pictures(client, w):
    pa = w.h(w.pa)
    u = ok(put(client, f"/universities/{w.uniA.id}/logo", pa, picture((400, 400))))
    assert u["logo_url"] and u["cover_url"] is None
    u = ok(put(client, f"/universities/{w.uniA.id}/cover", pa, picture((1600, 900))))
    assert u["cover_url"]
    assert ok(client.get(f"{API}/students/me/profile", headers=w.h(w.stA)))["university_logo_url"] == u["logo_url"]
    assert put(client, f"/universities/{w.uniA.id}/logo", w.h(w.coA1), picture()).status_code == 403
    assert ok(client.delete(f"{API}/universities/{w.uniA.id}/cover", headers=pa))["cover_url"] is None


def test_media_serves_pictures_only(client, w, f, db):
    assert client.get(f"{API}/media/{uuid.uuid4()}").status_code == 404
    # a document is never served by this address, even when its id is known
    doc = files.save_bytes(db, pdf("private"), files.PDF, "cv.pdf", "cv", w.stA)
    db.commit()
    assert client.get(f"{API}/media/{doc.id}").status_code == 404


# ---------------------------------------------------------------- the public showcase
def test_showcase_holds_public_open_data_only(client, w, f, db):
    f.company(status="pending", name="Pending Company")
    old = f.vacancy(w.cs1, [w.cs_major], title="Closed Trainee")
    old.application_deadline = clock.now() - timedelta(days=1)
    f.vacancy(w.cs1, [w.cs_major], title="Draft Trainee", publish=False)
    f.vacancy(w.cs1, [w.cs_major], title="Trainee for University A", universities=(w.uniA,))  # FR-VAC-02
    f.commit()
    r = client.get(f"{API}/public/showcase")
    s = ok(r)
    assert s["totals"] == {"universities": 2, "companies": 2, "open_vacancies": 1, "students": 3}
    assert [(v["title"], v["company_name"]) for v in s["vacancies"]] == [("Backend Trainee", "Nakheel")]
    assert [(c["name"], c["open_vacancies"]) for c in s["companies"]] == [("Nakheel", 1), ("Sahil", 0)]
    assert {u["name_en"] for u in s["universities"]} == {w.uniA.name_en, w.uniB.name_en}
    for person in (w.stA, w.stA2, w.stB, w.ca1, w.cs1, w.coA1, w.pa):  # nothing about any person
        assert person.email not in r.text and person.name_en not in r.text


# ---------------------------------------------------------------- the showcase seed
def test_showcase_seed_is_safe_in_production_and_runs_again(client, db):
    seed_reference(db)
    added = seed_showcase(db)  # production: no password, no students
    db.commit()
    data = load()
    new = [c for c in data["companies"] if "admin" in c]
    assert added["companies"] == len(new) and added["students"] == 0
    assert added["vacancies"] == sum(len(c["vacancies"]) for c in new)
    for c in new:
        company = db.scalar(select(Company).where(Company.commercial_reg_no == c["cr"]))
        assert company.status == "verified" and company.logo_file_id and company.cover_file_id
        admin = db.scalar(select(User).where(User.email == c["admin"]["email"]))
        assert admin.is_company_admin and admin.password_hash is None and admin.email_confirmed_at is None
        login = client.post(f"{API}/auth/login", json={"email": admin.email, "password": "Demo-2026-pass"})
        assert login.status_code == 401  # nobody can sign in with a showcase account
    for name in data["universities"]:
        uni = db.scalar(select(University).where(University.name_en == name))
        assert uni.logo_file_id and uni.cover_file_id
    assert seed_showcase(db) == {"companies": 0, "vacancies": 0, "students": 0, "pictures": 0}  # idempotent

    shown = ok(client.get(f"{API}/public/showcase"))
    assert shown["totals"]["open_vacancies"] == added["vacancies"]
    assert all(c["logo_url"] and c["cover_url"] for c in shown["companies"])
    assert len(json.dumps(shown)) < 50_000


def test_showcase_logins_give_each_company_admin_a_password_once(client, db):
    """CR-18: the hosted quick sign-in can offer every company's manager once the operator runs --showcase-logins."""
    seed_reference(db)
    seed_showcase(db)
    db.commit()
    logins = showcase_logins(db)
    db.commit()
    assert set(logins) == {c["admin"]["email"] for c in load()["companies"] if "admin" in c}
    email, password = next(iter(logins.items()))
    assert ok(client.post(f"{API}/auth/login", json={"email": email, "password": password}))
    assert showcase_logins(db) == {}  # an account that has a password is left alone


def test_showcase_media_files_are_all_there():
    """Every picture the showcase names is in seed_data/media (a missing file would be skipped without a word)."""
    data = load()
    names = [p for c in data["companies"] for p in (c.get("logo"), c.get("cover")) if p]
    names += [p for u in data["universities"].values() for p in u.values()]
    names += list(data["photos"].values())
    from app.seed_showcase import MEDIA
    missing = [n for n in names if not (MEDIA / n).is_file()]
    assert missing == []
