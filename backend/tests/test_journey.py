"""CR-18: one acceptance at a time, what former trainees thought of a company shown to applicants, the student's
training journey, and who verifies a student."""
import uuid

from sqlalchemy import select

from app.core import clock
from app.models import Application, CompanyEvaluation, Notification, Placement
from tests.increment4 import final_grade, placed_students, prepare

API = "/api/v1"


def ok(r, status=200):
    assert r.status_code == status, r.text
    return r.json() if r.content else None


# ---------------------------------------------------------------- one acceptance at a time
def test_at_vac_06_an_acceptance_closes_applying_and_withdraws_the_other_applications(client, w, f, db):
    second = f.vacancy(w.ca2, [w.cs_major], title="Second vacancy")
    third = f.vacancy(w.ca2, [w.cs_major], title="Third vacancy")
    f.commit()
    st = f.headers(w.stA)
    a1 = ok(client.post(f"{API}/vacancies/{w.vac.id}/applications", headers=st), 201)
    a2 = ok(client.post(f"{API}/vacancies/{second.id}/applications", headers=st), 201)
    ok(client.post(f"{API}/applications/{a1['id']}/accept", headers=f.headers(w.cs1)))
    db.expire_all()
    other = db.get(Application, uuid.UUID(a2["id"]))
    assert (other.status, other.withdraw_reason) == ("withdrawn", "accepted_elsewhere")
    told = db.scalars(select(Notification).where(Notification.user_id == w.stA.id,
                                                 Notification.event == "application.withdrawn_auto")).one()
    assert told.params["why_en"] == "another company accepted you" and told.params["vacancy"] == "Second vacancy"

    r = client.post(f"{API}/vacancies/{third.id}/applications", headers=st)
    assert r.status_code == 409 and r.json()["code"] == "ALREADY_ACCEPTED"
    listed = {v["id"]: v for v in ok(client.get(f"{API}/vacancies", headers=st))["items"]}
    closed = listed[str(third.id)]
    assert (closed["eligible"], closed["ineligible_reason"]) == (False, "already_accepted")
    # the withdrawn application cannot be accepted by the other company
    assert client.post(f"{API}/applications/{a2['id']}/accept", headers=f.headers(w.ca2)).status_code == 409
    # and the other students are not touched (the list's order is not fixed, so look the vacancy up)
    seen = {v["id"]: v for v in ok(client.get(f"{API}/vacancies", headers=f.headers(w.stA2)))["items"]}
    assert seen[str(w.vac.id)]["eligible"] is True


def test_at_vac_06_a_company_cannot_accept_a_student_another_company_accepted(client, w, f, db):
    """Applications from before CR-18 can leave a student with an acceptance and another open application."""
    second = f.vacancy(w.ca2, [w.cs_major])
    a1 = f.application(w.stA, w.vac)
    a2 = f.application(w.stA, second)
    a1.status = "accepted"
    f.commit()
    r = client.post(f"{API}/applications/{a2.id}/accept", headers=f.headers(w.ca2))
    assert r.status_code == 409 and r.json()["code"] == "STUDENT_ALREADY_ACCEPTED"
    ok(client.post(f"{API}/applications/{a2.id}/decline", headers=f.headers(w.ca2)))


def test_at_vac_04_a_placed_student_cannot_apply_again_in_the_cycle(client, w, f, db):
    f.placement(w.stA, w.vac, w.cs1, w.coA1, w.asA1)
    second = f.vacancy(w.ca2, [w.cs_major])
    f.commit()
    r = client.post(f"{API}/vacancies/{second.id}/applications", headers=f.headers(w.stA))
    assert r.status_code == 409 and r.json()["code"] == "ALREADY_PLACED"


def test_at_vac_04_a_verified_student_without_an_open_cycle_is_told_who_enrolls(client, w, f, db):
    alone = f.student(w.A1, w.cs_major)
    db.commit()
    h = f.headers(alone)
    r = client.post(f"{API}/vacancies/{w.vac.id}/applications", headers=h)
    assert r.status_code == 403 and r.json()["code"] == "NOT_ENROLLED"
    assert client.get(f"{API}/students/me/matches", headers=h).json()["code"] == "NOT_ENROLLED"


# ---------------------------------------------------------------- ratings of the company
def _rate(db, p: Placement, scores: tuple[int, int, int, int], recommend: bool) -> None:
    db.add(CompanyEvaluation(placement_id=p.id, learning_opportunities=scores[0], supervision_quality=scores[1],
                             work_environment=scores[2], relevance_to_major=scores[3], would_recommend=recommend,
                             comment="Only the coordinator reads this", submitted_at=clock.now()))
    db.commit()


def test_at_evl_05_students_see_a_company_rating_from_the_minimum_without_comments(client, w, f, db):
    trainees = placed_students(f, w, 3, w.cs1)
    _rate(db, trainees[0], (5, 4, 4, 3), True)
    _rate(db, trainees[1], (3, 2, 4, 3), False)
    st = f.headers(w.stA)

    def rating() -> dict:
        return ok(client.get(f"{API}/vacancies/{w.vac.id}", headers=st))["company_rating"]

    below = rating()
    assert (below["answers"], below["min_answers"], below["shown"]) == (2, 3, False)
    assert below["overall"] is None and below["recommend_rate"] is None  # no single answer can be read back

    _rate(db, trainees[2], (4, 3, 4, 3), True)
    shown = rating()
    assert (shown["answers"], shown["shown"]) == (3, True)
    assert (shown["learning_opportunities"], shown["supervision_quality"], shown["overall"]) == ("4.00", "3.00", "3.50")
    assert shown["recommend_rate"] == 66.7
    listed = client.get(f"{API}/vacancies", headers=st)
    assert "Only the coordinator reads this" not in listed.text
    assert {v["company_rating"]["answers"] for v in listed.json()["items"] if v["company_name"] == "Nakheel"} == {3}
    # the company itself is not shown its rating on its vacancies
    assert ok(client.get(f"{API}/vacancies/{w.vac.id}", headers=f.headers(w.cs1)))["company_rating"] is None


def test_at_evl_05_a_cancelled_placement_does_not_count_in_the_rating(client, w, f, db):
    trainees = placed_students(f, w, 3, w.cs1)
    for p in trainees:
        _rate(db, p, (5, 5, 5, 5), True)
    ok(client.post(f"{API}/placements/{trainees[0].id}/cancel", headers=f.headers(w.coA1),
                   json={"reason": "The company closed the department."}))
    seen = ok(client.get(f"{API}/vacancies/{w.vac.id}", headers=f.headers(w.stA)))["company_rating"]
    assert (seen["answers"], seen["shown"]) == (2, False)


# ---------------------------------------------------------------- the journey
def _journey(client, f, user) -> dict:
    me = ok(client.get(f"{API}/me", headers=f.headers(user)))
    journey = ok(client.get(f"{API}/dashboard", headers=f.headers(user)))["journey"]
    assert me["student_stage"] == journey["stage"]
    return journey


def test_at_dsh_01_the_journey_follows_the_student_from_registration_to_the_grade(client, w, f, db):
    pending = f.student(w.A1, w.cs_major, status="pending")
    alone = f.student(w.A1, w.cs_major)
    db.commit()
    j = _journey(client, f, pending)
    assert j["stage"] == "pending" and j["coordinator"]["id"] == str(w.coA1.id)
    assert (j["college_en"], j["university_en"]) == ("College of Computing", "Imam Abdulrahman Bin Faisal University")
    assert _journey(client, f, alone)["stage"] == "not_enrolled"
    j = _journey(client, f, w.stA)
    assert j["stage"] == "searching" and j["cycle"]["name"] == "Co-op Fall 2026"

    a = f.application(w.stA, w.vac, accept_by=w.cs1)
    f.commit()
    j = _journey(client, f, w.stA)
    assert j["stage"] == "accepted" and j["accepted"]["company_name"] == "Nakheel" and j["placement"] is None

    prepare(f, w.cycle)
    f.commit()
    ok(client.post(f"{API}/placements", headers=f.headers(w.coA1),
                   json={"application_id": str(a.id), "academic_supervisor_id": str(w.asA1.id)}), 201)
    j = _journey(client, f, w.stA)
    assert j["stage"] == "in_training" and j["placement"]["academic_supervisor"]["id"] == str(w.asA1.id)
    assert j["placement"]["grade_status"] == "draft" and j["placement"]["grade_total"] is None

    final_grade(f, db, w, db.scalar(select(Placement).where(Placement.application_id == a.id)))
    j = _journey(client, f, w.stA)  # the cycle is still open, but the student finished in it
    assert j["stage"] == "completed" and j["placement"]["grade_status"] == "final"
    assert j["placement"]["grade_total"] is not None and j["certificate"] is None


def test_at_dsh_01_other_roles_have_no_journey(client, w, f, db):
    for user in (w.coA1, w.cs1, w.asA1, w.pa):
        assert ok(client.get(f"{API}/me", headers=f.headers(user)))["student_stage"] is None
    assert ok(client.get(f"{API}/dashboard", headers=f.headers(w.coA1)))["journey"] is None


def test_at_org_02_the_registration_form_knows_which_colleges_have_a_coordinator(client, w, f, db):
    colleges = {c["name_en"]: c["has_coordinator"] for u in ok(client.get(f"{API}/universities"))
                for c in u["colleges"]}
    assert colleges["College of Computing"] is True
    w.coA2.is_active = False
    db.commit()
    colleges = {c["name_en"]: c["has_coordinator"] for u in ok(client.get(f"{API}/universities"))
                for c in u["colleges"]}
    assert colleges["College of Engineering"] is False
