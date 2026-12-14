# InternSync – Change Requests

Change log required by SRS Section 10.6 and SPMP Section 8. Each approved change raises the version of the documents it touches. Requirement IDs are never reused.

| **ID** | **Date** | **Change** | **Status** |
|:--:|:--:|:---|:--:|
| CR-01 | Oct 13, 2026 | Zero-cost reference deployment | Approved |
| CR-02 | Oct 13, 2026 | UC-15 added to SRS Table 3.1 | Approved |
| CR-03 | Oct 13, 2026 | Weekly working days added to FR-CYC-01 | Approved |
| CR-04 | Oct 13, 2026 | Change requests logged in the repository | Approved |
| CR-05 | Oct 20, 2026 | One platform for many universities and companies: open registration with verification, Platform Admin, direct vacancy publishing, no CSV import | Approved |
| CR-06 | Oct 23, 2026 | Training type part of eligibility | Approved |
| CR-07 | Oct 24, 2026 | Increment 1 implementation adjustments to the design and the API | Approved |
| CR-08 | Oct 26, 2026 | Increment 2 implementation adjustments to the design, the API, and the deployment | Approved |
| CR-09 | Oct 27, 2026 | Increment 3 implementation adjustments: PDF library, similarity passages, API details | Approved |
| CR-10 | Oct 28, 2026 | Offline mode: a saved copy of the pages opened in the session, and drafts kept on the device until saved | Approved |
| CR-11 | Oct 28, 2026 | Increment 4 implementation adjustments: retention and anonymization endpoints, certificate details, idle limit on the device | Approved |
| CR-12 | Nov 14, 2026 | Software Design Description on the official 2026 template; design documents aligned with the built system | Approved |
| CR-13 | Dec 7, 2026 | Quick demo sign-in on the login page: one button per demo account, also on the hosted site, whose demo accounts are public | Approved |
| CR-14 | Dec 7, 2026 | The hosted system runs on one self-hosted server (AWS Lightsail) at `internsync.tech`; the zero-cost reference deployment stays prepared | Approved |
| CR-15 | Dec 7, 2026 | Interface refresh: a public landing page, pictures of people, companies, and universities, a company profile page, and layouts that grow with the screen | Approved |
| CR-16 | Dec 7, 2026 | Team of five: Khalid Alajmi left the team; his tasks and test cases moved to Salam Alsaour and Ali Alghafly | Approved |
| CR-17 | Dec 13, 2026 | The hosted server updates itself from `main` within 5 minutes of a merge | Approved |
| CR-18 | Dec 14, 2026 | A clearer site: the student's journey by stage, one acceptance at a time, company ratings for students, who approves an account, the user in the header, and a grouped demo sign-in | Approved |
| CR-19 | Dec 14, 2026 | The quick demo sign-in on the local copy only: the hosted site's login page has none, and its web app carries no password | Approved |

## CR-01 – Zero-cost reference deployment

- **Requested by:** Salam Alsaour (Team Leader), Oct 13, 2026.
- **Change:** replace the single Linux VM of SRS 3.4 and the Railway recommendation of diagram pack v1.0 with free tiers:
  - Vercel Hobby for the PWA.
  - Hugging Face Spaces CPU Basic (2 vCPU, 16 GB RAM) for the API container with the embedding model and scheduler.
  - Supabase Free for PostgreSQL with pgvector and private file storage.
  - Gmail SMTP for email.
  - Docker Compose stays the local and self-hosted option (NFR-PRT-02).
- **Reason:** the project must cost nothing. Railway's Free plan gives US$1 of credit per month and 0.5 GB RAM per service, which cannot run the API with the model all the time; its Hobby plan costs US$5 per month.
- **Affected:**
  - SRS 3.4, Section 5 introduction, NFR-PER-01 (acceptance criterion), 6.2, Table 6.2, C-04, C-10, and D-05.
  - SPMP 6.2, 6.3, and 7 (new risk).
  - Diagram 9.
  - Design document Section 3.
- **Effect on schedule:** none; less server administration. New risk: free-tier sleep, pause, and size limits, handled by a keep-alive job, nightly backups, and the Docker Compose fallback.
- **Decision:** approved by the Team Leader. SRS 1.1, SPMP 1.1, diagram pack 1.1.

## CR-02 – UC-15 in the use case table

- **Change:** add "UC-15 Send reminders, late flags, and escalations" (actor: scheduler) to SRS Table 3.1. The use case diagram already showed it.
- **Affected:** SRS 3.3.
- **Effect on schedule:** none.
- **Decision:** approved. SRS 1.1.

## CR-03 – Working days in the cycle definition

- **Change:** FR-CYC-01 now includes the weekly working days of the cycle. Its acceptance criterion now also checks each week's scheduled days.
- **Reason:** FR-ATT-01 records attendance "out of the scheduled working days" and assumption A-08 says they are the same for the whole cycle, but no requirement captured them.
- **Affected:** SRS FR-CYC-01; design `training_cycles.working_days` and `cycle_weeks.scheduled_days`.
- **Effect on schedule:** none.
- **Decision:** approved. SRS 1.1.

## CR-04 – Change requests logged in the repository

- **Change:** change requests are recorded in this file; a GitHub issue labelled "change-request" is optional.
- **Reason:** the requirements and design documents are now maintained as Markdown in the repository, so the change log lives next to them.
- **Affected:** SRS 10.6, SPMP 8.
- **Effect on schedule:** none.
- **Decision:** approved. SRS 1.1, SPMP 1.1.

## CR-05 – One platform for many universities and companies

- **Requested by:** Salam Alsaour, Oct 20, 2026.
- **Change:**
  - InternSync becomes one platform, run by its provider, that connects many universities, their colleges, many companies, and students.
  - A fifth role, **Platform Admin** (the provider), maintains universities, colleges, and the skill vocabulary, verifies coordinators and companies, and sets the platform defaults. It sees no academic records.
  - **Open registration with verification** (new SRS Section 4.17, FR-ORG-01 – 09):
    - A student registers for one college with proof of registration in the co-op course; the college's Coordinator verifies the student and enrols them in a cycle.
    - A coordinator registers for one college with an appointment letter; the Platform Admin verifies. Each college has exactly one Coordinator.
    - A company representative registers the company with the commercial registration and a letter of authorization; the Platform Admin verifies, and the representative becomes the **Company Admin**.
    - Academic supervisors are invited by their Coordinator, and further company supervisors by the Company Admin; invitations need no verification.
    - Verification documents are seen only by the uploader and the reviewer and are deleted 30 days after the decision.
  - A company supervisor's trainees may come from any university and any academic supervisor.
  - **Companies publish vacancies directly** (Draft, Published, Closed); the coordinator's review of vacancies is removed. A vacancy may be limited to target universities. The Coordinator still confirms each placement.
  - **CSV import is removed** (FR-PRF-01 deleted, SRS 6.3.1 removed).
  - Similarity checks compare reports of the same university only.
  - F16 – F19 (Could) stay in scope.
- **Reason:** the product is meant to work like an open network (as on LinkedIn) where anyone can join and trust comes from verification, instead of one university importing its users. Direct publishing removes a review step from the coordinators, and self-registration makes the CSV import unnecessary.
- **Affected:**
  - SRS 1 – 4, 4.17 (new), 5, 6.1 – 6.3, 7, 8, 9.1 – 9.3, 10.5, and Appendix A: 125 active requirements (82 Must, 36 Should, 7 Could); use cases UC-16 – UC-20 added; FR-MAT-03 made consistent with FR-VAC-02.
  - Design document 1.2: organizations and verification tables (49 tables), routes, scoping, jobs, Table 8.1.
  - API specification 1.1: registration, invitations, verification requests, organizations, Platform Admin scope; `NOT_ELIGIBLE` no longer covers a vacancy outside the student's university (that is `403`).
  - Diagrams 1, 2, 3a, 4c, 5, 6a – 6d (ERD in four parts), 7b, 8, 11; diagram pack 1.2.
  - Wireframes: `Register`, `Verification_Pending`, `CS_Team`, `CO_Students`, `CO_Supervisors`, and four Platform Admin screens added; `CO_Import` removed; 14 screens edited.
  - SPMP 1.2: T4, M2 status, data plan, and risks.
- **Effect on schedule:** milestones are unchanged. Increment 1 gains the registration and verification work (FR-ORG, 7 Must) and starts 5 days late because the design was redone; part of this is offset by removing the CSV import and the vacancy review. Tracked as a new SPMP risk.
- **Decision:** approved by Salam Alsaour. SRS 1.2, design document 1.2, API specification 1.1, SPMP 1.2, diagram pack 1.2, wireframes 1.1.
- **Follow-up (SRS 1.3, Oct 23, 2026):** NFR-MNT-03 and the glossary now name the Platform Admin for platform defaults and the skill vocabulary. The same version restructures the SRS to the course template; that is an editorial change, not a change request.

## CR-06 – Training type part of eligibility

- **Requested by:** Salam Alsaour, Oct 23, 2026 (found during the Increment 1 requirements analysis, decision RQ-1).
- **Change:** a student may apply only to a vacancy whose training type (Co-op or Summer) equals the type of the cycle the student is enrolled in. Other vacancies stay visible when browsing, with the reason.
- **Reason:** without this rule a student of a Summer cycle could apply to a Co-op vacancy and be placed in training of the wrong kind; nothing in the SRS prevented it.
- **Affected:** SRS FR-VAC-04 and FR-MAT-03 (version 1.4); design document 4.4 and 6.2; API error `NOT_ELIGIBLE` with reason `training_type_mismatch`.
- **Effect on schedule:** none; one more condition in the eligibility check, built in Increment 1.
- **Decision:** approved. SRS 1.4.

## CR-07 – Increment 1 implementation adjustments

- **Requested by:** Salam Alsaour, Oct 24, 2026 (found while building and testing Increment 1).
- **Change:** no requirement changes; the design and the API contract follow what the tests showed was needed:
  - `PATCH /me` answers before the privacy notice is acknowledged, so the notice can be read in the other language.
  - A purged verification document keeps its file reference and gets `purged_at`; the file endpoint answers `410 FILE_PURGED`. Before, the reference was set to null, which lost the record of what was submitted.
  - Scheduled jobs take a transaction-level advisory lock. With a session-level lock, a pooled database connection could keep the lock after a run, and the job would never run again. The Missing flag also runs 30 seconds after the API starts, so a restarted or woken API catches up at once.
  - New endpoints: `GET /admin/universities` (the Platform Admin also sees inactive universities and colleges) and `GET /placements/candidates` (accepted applicants waiting for the coordinator, with the company's supervisors). `GET /placements` gains the `company_id` filter of the specification.
  - Development-only demo clock (`/dev/clock`), mounted only when `ENV` is `development` or `test`, so the M3 demo can show late and missing reports without waiting a week.
  - Error codes added to the specification: `STUDENT_NUMBER_TAKEN`, `DUPLICATE_NAME`, `FILE_PURGED`, `SEATS_BELOW_PLACEMENTS`, `ACADEMIC_SUPERVISOR_INVALID`, `COMPANY_SUPERVISOR_INVALID`, `INTERNAL_ERROR`; `RATE_LIMITED` described as the registration limit; audit filters named `date_from` and `date_to`.
  - Academic and company supervisors see the cycles of their own placements.
  - The permission matrix lists the callers allowed past the role gates; scope cases are tested in the module suites. CI checks that the committed OpenAPI document and TypeScript types match the code.
- **Reason:** each item either closes a defect found by the tests or records behaviour the screens need.
- **Affected:** design document 2.3, 4 (data dictionary), 5.3, and 7.2 (version 1.3); API specification 3.1, 3.2, 3.7, 3.18, 3.20, 5, and 6 (version 1.2); Increment 1 design, Section 12.
- **Effect on schedule:** none.
- **Decision:** approved. Design 1.3, API specification 1.2.

## CR-08 – Increment 2 implementation adjustments

- **Requested by:** Salam Alsaour, Oct 26, 2026 (found while building and testing Increment 2).
- **Change:** no requirement changes. The design, the API contract, and the deployment follow what the build and the tests showed was needed:
  - **Matching settings:** the JSON setting `matching.weights` becomes three numeric settings (`matching.weight_semantic`, `matching.weight_required`, `matching.weight_preferred`), so every setting has the same range check. Settings may be decimals.
  - **Downloads:** `GET /files/{id}` streams the file after the permission check with both storage backends instead of redirecting to a signed link, so no link to the bucket ever leaves the API. The unused setting `files.signed_url_seconds` is removed. NFR-SEC-04 is unchanged; one line of SRS Section 4.3 describes the interface.
  - **Attendance:** an `attendance_weeks` row may hold only an unlock (`attended_days`, `recorded_by`, and `recorded_at` null together), so the coordinator can unlock a week that was never recorded. The week's `locked` flag is reported apart from its state.
  - **Evaluations:** a final evaluation is reopened only while its grade is `draft` (`409 INVALID_TRANSITION` otherwise).
  - **Payloads:**
    - The ranking has `total` and a `mode` per item.
    - The development plan has no `message`; the client shows "No resource available yet".
    - The `missing` items of `PRECONDITIONS_UNMET` carry no text.
    - Attendance and grades carry `can_*` flags for the caller.
    - Placements carry `attendance_percent` and `grade_status`.
    - Dashboard items may carry `status` or `oldest_days`; the grade items link to the grades page.
    - `/version` and the deep health check name the loaded model.
  - **Schema names:** unique names in the OpenAPI document (`AttendanceWeekOut`, `DashboardItem`, `EvaluationItem`, `EvaluationDraftIn`, `EvaluationOverview`, `GradeCommentIn`).
  - **Deployment:**
    - Row level security on every table (migration `0003`); the skill synonyms added in this increment reach older databases once (migration `0004`), since the seed never changes existing skills.
    - The API refuses to start in production without a real `JWT_SECRET`.
    - The model is downloaded into the image and read offline.
    - The backup keeps the database for 30 days and the files for 7 days, because artifact storage of a private repository is limited to 500 MB.
    - The GitHub Actions limits are those of a private repository.
    - The Supabase and Vercel projects are created when the deployment is switched on, after the owner's Hugging Face steps ([Deployment](Deployment.md)).
  - **Schedule:** the development plan (FR-MAT-06), a stretch item planned for Increment 3, was delivered in Increment 2.
- **Reason:** each item either closes a defect found by the tests or the browser check, or records behaviour the screens and the deployment need.
- **Affected:**
  - Design document 3.2, 3.4, 3.5, 4.3.2 (Table 4.1), 4.3.6, 5.1, and 5.5 (version 1.4).
  - API specification 3.7, 3.11, 3.12, 3.19, 3.20, 4.5, 4.6, 4.9, and 4.10 (version 1.3).
  - SRS 4.3 (version 1.5).
  - SPMP Sections 4 and 5 (version 1.4).
  - Increment 2 design, Sections 2, 4, 8, 10, 11, and 12.
- **Effect on schedule:** none; FR-MAT-06 is delivered earlier than planned.
- **Decision:** approved. Design 1.4, API specification 1.3, SRS 1.5, SPMP 1.4.

## CR-09 – Increment 3 implementation adjustments

- **Requested by:** Salam Alsaour, Oct 27, 2026 (found while building and testing Increment 3).
- **Change:** no requirement changes. The design and the API contract follow what the build and the tests showed was needed:
  - **PDF library:** fpdf2 with HarfBuzz text shaping (`uharfbuzz`) instead of WeasyPrint. WeasyPrint needs Pango and GTK system libraries that do not install with pip, notably on Windows. fpdf2 installs with pip everywhere and, with the bundled Noto fonts, joins Arabic letters and orders right-to-left text (NFR-L10N-03, D-07).
  - **Similarity passages:** about one sentence (8 to 25 words) instead of 40 to 80 words. A passage counts for a source report when the source report's passages near it, taken together, contain at least half of its word 5-grams.
    - On the evaluation set, reports that copied about half of their text were found 4 times out of 10 with the old passages, and 10 times out of 10 with the new ones; no original report was flagged in either case.
    - Copied sentences shared a long passage with the student's own words, and the passages of two reports seldom line up.
    - The setting was chosen on the same set that measures it; a held-out set is planned for M6.
  - **Data:** `report_passages` gains `slot_id`, so every version of the same report is left out without a join; `similarity_checks` gains `attempts` and `created_at` for the retry job.
  - **API details:**
    - The transfer rules: an active member who has set a password; a coordinator without active students. New error codes `TRANSFER_TARGET_INVALID` and `SUPERVISOR_HAS_STUDENTS`.
    - The similarity result as built (`status` `none`; `sources` with `author` and `can_decide`).
    - Notification items carry their text in the caller's language; the push endpoints answer `204`.
    - The history entry fields; exports in the caller's language and audited.
  - **Demo data:** a former student of an earlier, closed cycle with an accepted week 1 report, so the M5 demo can show a similarity flag.
- **Reason:** the PDF library would not install on the development machines; the evaluation showed the original passage size missed half-copied reports; the rest records behaviour the screens need.
- **Affected:**
  - Design document 1.3, 4.3.5, 5.6, and 6.3 (version 1.5).
  - API specification 3.2, 3.10, 3.15, 3.17, 3.18, 4.8, and 5 (version 1.4).
  - Increment 3 design, Section 12.
- **Effect on schedule:** none.
- **Decision:** approved. Design 1.5, API specification 1.4.

## CR-10 – Offline mode

- **Requested by:** Salam Alsaour (project owner), Oct 28, 2026: the app should still do something useful without a connection.
- **Change:** FR-PWA-03 is extended. Until now the app opened offline with a message only, and Increment 3 kept no API answers on the device (its decision RQ-5).
  - Pages opened earlier in the same signed-in window stay readable offline, marked "Saved copy" with the time of the copy. A page never opened says that it is not saved on the device.
  - Text typed into a weekly or final report, or into an evaluation, is kept on the device and saved to the server as a draft when the connection returns. If a newer draft was saved meanwhile, the user chooses which text to keep.
  - Submitting and every other change still need the connection, so deadlines and Late flags keep using server time.
- **Privacy (NFR-PRV):**
  - The saved copy lives in the window's session storage. It ends when the window closes, at sign-out, and at the idle limit, which the app now also applies offline (FR-AUT-03).
  - Drafts are kept in local storage under the user's ID until they reach the server, for 7 days at most, and are deleted at sign-out.
  - Files, exports, the audit log, notification counts, and the Platform Admin's pages are never kept.
- **Reason:** students write reports at training sites with a weak connection; supervisors read reports on the move.
- **Affected:**
  - SRS FR-PWA-03 and its acceptance criterion (version 1.6).
  - Design document 7.1, 7.3, and 8.3 (version 1.6).
  - Increment 4 requirements RQ-1 and RQ-2, and design Section 8.
- **Effect on schedule:** none; built in Increment 4.
- **Decision:** approved. SRS 1.6.

## CR-11 – Increment 4 implementation adjustments

- **Requested by:** Salam Alsaour, Oct 28, 2026 (found while designing and building Increment 4).
- **Change:** no requirement changes. The design and the API contract record what the build needed:
  - **Retention and anonymization (NFR-PRV-04):**
    - `colleges.retention_months` (default 12) with `GET` and `PUT /colleges/{id}/retention`;
    - `GET /cycles/{id}/anonymization` with the counts, and `POST /cycles/{id}/anonymize` with a confirmation;
    - `training_cycles.anonymized_at` and `anonymized_by`, `users.anonymized_at`, and `files.purged_at`;
    - an anonymized cycle cannot be reopened;
    - the audit log stays append-only and hides the values of anonymized students when it is read;
    - the registration entry no longer stores the email address.
  - **Certificates:**
    - `GET /placements/{id}/certificate` for the grade page;
    - the public answer names the university and college in both languages and says when the name was removed;
    - the code is accepted with or without dashes and in any case;
    - the notifications `certificate.issued` and `certificate.revoked`.
  - **Evaluation of the company and survey:** `GET /placements/{id}/feedback` with what the student can still do; the dashboard items `feedback_due` (student) and `leniency_alerts` (coordinator).
  - **Idle limit:** `GET /me` returns `idle_timeout_minutes`, so the app ends the session after the same idle time online and offline. The notification count, which the app asks for every minute, had kept the server session alive while a window stayed open.
  - **New error codes:**
    - `CERTIFICATE_REVOKED`, `FEEDBACK_NOT_OPEN`, `ALREADY_SUBMITTED`;
    - `CYCLE_NOT_CLOSED`, `RETENTION_NOT_OVER`, `ALREADY_ANONYMIZED`, `CONFIRM_REQUIRED`.
  - **Demo data:** a closed summer 2025 cycle with Final grades, a certificate, answers, a generous company, and an ended retention period.
- **Reason:** the design described these functions but left the endpoints, the retention setting, and the audit log rule open.
- **Affected:**
  - Design document 4.3.1, 4.3.2, 4.3.8, 4.5, 5.6, and 5.7 (version 1.6).
  - API specification 3.3, 3.12, 3.14, 3.16, 4.11, and 5 (version 1.5).
  - Increment 4 design, Section 12.
- **Effect on schedule:** none.
- **Decision:** approved. Design 1.6, API specification 1.5.

## CR-12 – SDD on the course template and design documents aligned with the build

- **Requested by:** Salam Alsaour, Nov 14, 2026 (the course published the official 2026 SDD template and rubric for Project 6; SDD 1.0 had been made on an earlier template).
- **Change:** no requirement changes.
  - **SDD 1.1:** the [Software Design Description](Project_6_SDD/InternSync_SDD.md) (IEEE 1016) moves to the official 2026 template (university cover with the team table) and is expanded for the 2026 rubric, which gives Design Considerations the largest weight: assumptions and constraints with their effect on the design, design goals with measured results, fifteen design decisions with the options considered (SDD 3.5), a description of every module with its inputs, outputs, and algorithm, and traceability of every requirement area to SRS 1.6. The Word and PDF files are generated on the new template ([build](Project_6_SDD/build/README.md)); version 1.0 is kept in `Project_6_SDD/old/`.
  - **New figures** in the diagram pack: the layered architecture (12), two UML class diagrams of the whole domain model (13a, 13b), and the sign-in sequence (14). They also have tabs, with zoom, in the bilingual [diagrams.html](diagrams.html), together with the report review class diagram, which had no tab yet.
  - **Corrections found while writing the SDD**, so that every document describes the system as built:
    - the backend runs on Python 3.11, as in Docker and CI (design 1.3 said 3.12);
    - the PWA uses a hand-written service worker (`frontend/public/sw.js`) and the web app manifest, not `vite-plugin-pwa` (design 1.3);
    - the SQLAlchemy models of all modules are kept together in `app/models/`, and the record scope rules in `core/scope.py` and the services, not in a `models.py` and `policy.py` per module (design 2.2);
    - skill extraction scans the normalized tokens with a dictionary of phrases of 1 to 4 tokens, the longest phrase winning, as recorded in the Increment 1 design, not with an Aho–Corasick automaton (design 6.1);
    - the `embed_missing` job (every 15 minutes) embeds profiles and vacancies that have no vector yet (design 5.3);
    - files are streamed by the API, so the API conventions no longer mention a redirect to a short-lived link or the `302` status (API 1, as decided in CR-08);
    - the architecture figure says that files are streamed after the permission check, and the AI pipelines figure shows the training type in the eligibility filter (CR-06), passages of about one sentence (CR-09), and the measured top-5 result.
- **Reason:** the course requires the SDD on its 2026 template; rewriting it compared every design statement with the code.
- **Affected:**
  - SDD version 1.1.
  - Design document 1.3, 2.2, 5.3, and 6.1 (version 1.8).
  - API specification 1 (version 1.6).
  - Diagram pack figures 5, 8, 12, 13a, 13b, and 14 (version 1.3).
- **Effect on schedule:** none.
- **Decision:** approved. SDD 1.1, design 1.8, API specification 1.6, diagram pack 1.3.

## CR-13 – Quick demo sign-in

- **Requested by:** Salam Alsaour, Dec 7, 2026 (preparing the final demonstration, where every role is shown in turn).
- **Change:** no requirement changes; sign-in (FR-AUT-01) works as before.
  - The login page gets a second card, "Quick demo sign-in", with one button per demo account of the README (Platform Admin, coordinator, academic supervisor, Company Admin, company supervisor, and the five students). A button fills in the account and signs in with one click, through the same login call as the form; the account's landing page then opens.
  - **Where it shows:** always in development, where every demo account of `python -m app.seed --demo` has the password `Demo-2026-pass`. In a production build it is on, with the hosted site's passwords (`HOSTED_PASSWORDS` in `frontend/src/lib/demo.ts`, also listed in the README), and offers only the accounts whose password it knows, so the hosted Platform Admin gets no button. `VITE_DEMO_LOGIN=0` (`DEMO_LOGIN=0` in `deploy/.env`) hides it; `VITE_DEMO_PASSWORDS` (`DEMO_PASSWORDS`) overrides or adds passwords.
  - Code: `frontend/src/lib/demo.ts` (the accounts and the switch), `frontend/src/pages/public/Login.tsx`, the texts in Arabic and English, the build arguments in `deploy/web.Dockerfile` and `deploy/docker-compose.prod.yml`; unit tests in `frontend/src/lib/demo.test.ts`.
- **Reason:** signing in by typing an email and a password for each of the five roles takes time during a 15-minute demonstration.
- **Public demo accounts:** by the owner's decision (Dec 7, 2026), the hosted demo accounts and their passwords are public, in the README and on the hosted login page: InternSync is a course project with synthetic data, no real users, and no commercial use. Anyone can sign in to the hosted site with these accounts and change its demo data; the data can be loaded again from the seed. The hosted Platform Admin's password is not published.
- **Affected:**
  - [README](../README.md), Run Locally (the hosted demo accounts).
  - [Demonstration script](Demo_Script.md) (version 1.1).
  - [deploy/README.md](../deploy/README.md) and `deploy/.env.example`.
- **Effect on schedule:** none.
- **Decision:** approved.

## CR-14 – Hosted system on one self-hosted server

- **Requested by:** Ahmed Kanaan, Nov 3, 2026 (pull request #9, `deploy/`); recorded in the documents by Salam Alsaour on Dec 7, 2026.
- **Change:** no requirement changes.
  - Since Nov 3, 2026, the hosted system at https://internsync.tech runs on one AWS Lightsail server with Docker Compose (`deploy/docker-compose.prod.yml`): Caddy serves the web app, forwards `/api` to the API, gets and renews the Let's Encrypt certificates, redirects HTTP and `www` to `https://internsync.tech`, and sends the security headers of `frontend/vercel.json`; the API image with the embedding model; PostgreSQL 16 with pgvector and no port open to the internet; uploaded files in a Docker volume; a nightly backup on the server. This is the self-hosted option of NFR-PRT-02 and Design 3.3.
  - The zero-cost reference deployment of CR-01 (Vercel, a Hugging Face Space, Supabase, Gmail SMTP) stays prepared as the alternative and has not been switched on.
  - The hosted demo accounts are the seed accounts with their own passwords, public in the README (CR-13) except the Platform Admin's. Search engines are asked to stay away (`robots.txt`, `X-Robots-Tag`).
  - **NFR-SEC-01 checked on Dec 7, 2026** ([Increment 5 test report](Increments/Increment_5/04_Test_Report.md), Section 7): HTTP is redirected to HTTPS, TLS 1.2 and 1.3 are accepted and TLS 1.1 is refused, the certificate is valid, and HSTS is sent. NFR-REL-01 (uptime) stays open until uptime is measured on this server.
- **Reason:** the owner's accounts for the reference deployment were not created, and one server runs the whole system, the embedding model included, without the sleep and pause limits of the free tiers.
- **Cost:** the server is outside the zero-cost reference deployment (C-04), which stays ready, so the system can still run at no cost.
- **Affected:**
  - [Deployment](Deployment.md) (version 1.4) and [deploy/README.md](../deploy/README.md).
  - Design document 3.3 (version 1.9).
  - [Final report](Final_Report.md) (version 1.1), [Key results](Key_Results.md), [Requirements status](Requirements_Status.md) (NFR-SEC-01 checked; `docs/tools/trace.py`).
  - [Increment 5 test report](Increments/Increment_5/04_Test_Report.md), Section 7.
  - [README](../README.md), Status.
  - Not changed: the submitted course documents (Mid Status Report 1.1, SDD 1.1). The SDD already shows the self-hosted option in Figure 4.3.
- **Effect on schedule:** none; the "switch on the hosted system" item of the Mid Status Report is done.
- **Decision:** approved. Deployment 1.4, design 1.9, final report 1.1.

## CR-15 – Interface refresh, pictures, and a public landing page

- **Requested by:** Salam Alsaour, Dec 7, 2026 (the pages were text only, their icons looked small on a 2K screen, and the site opened on a bare sign-in form).
- **Change:** FR-VAC-02 is extended and NFR-PRV-04 covers profile photos; no requirement is added or removed.
  - **Landing page.** The site's address opens a public landing page instead of the sign-in form: what InternSync does, live figures (universities, verified companies, open vacancies, verified students), the verified companies with their logos and open vacancies, the universities, and the latest open vacancies. Its data comes from `GET /public/showcase` (API 3.22), which holds public facts only. A vacancy with target universities is seen only by their students (FR-VAC-02), so the landing page neither lists nor counts it. Sign-in, registration, and the certificate check keep their own pages; a signed-in user goes straight to their dashboard.
  - **Pictures.** Every user can add a profile photo from the photo at the top of the menu; students also on their profile page. The Company Admin adds the company's logo and cover picture, and the Platform Admin those of the universities and of any company. An upload is PNG, JPEG, or WebP of up to 5 MB; the server saves it again as WebP without its metadata, such as the place a photo was taken (Design 5.5), and deletes the picture it replaces. Pictures are served by `GET /media/{id}` (API 3.21) without a token, because an `<img>` element cannot send one: the address holds a random ID and is given only inside the answers about records the caller may see. Documents keep the permission check of CR-08. Where there is no picture, the interface draws initials or a tile, so no page waits for uploads. An anonymization also deletes the profile photo (NFR-PRV-04), and the privacy notice names the photo (NFR-PRV-01).
  - **Company profile.** The company gets a page of its own, moved out of the Team page: logo, cover picture, industry (from a list of 14), a description of up to 1,500 characters, city, and website. Students see the logo, industry, and description with every vacancy; applicants and trainees appear with their photos.
  - **Interface refresh.** Every page is restyled on one design system (Design 8.2): a sidebar with the user's photo, one set of line icons, cards with pictures, and tables that turn into cards on phones. Sizes grow with the screen width, so text and icons are 20% larger on a 2K screen (2560 px). The browser tests still find no horizontal scrolling at 360, 768, 1366, and 1920 px (NFR-USA-03) and pass the contrast and keyboard checks (NFR-USA-04); every page of every role was also checked at 360 px.
  - **Data.** Migration 0007 adds the picture columns and the company's industry and description. `python -m app.seed --showcase` adds eight more verified companies with 20 open vacancies, each with a logo, a cover picture, and a description, plus photos for the demo accounts and pictures for the two universities. It is allowed in production, adds only what is missing, and gives its Company Admins no password, so nobody can sign in with them. `--demo` runs it too, with five more students (`s4@iau.edu.sa` to `s8@iau.edu.sa`) who have applied.
  - **Pictures of the demo data.** All were made for the project by its own scripts: the logos are drawn as SVG, and the photos and campus pictures are drawn illustrations of people and places that do not exist. No photo of a real person and no paid image service was used.
  - **Security headers.** The Content-Security-Policy of `frontend/vercel.json` allows pictures from the API's address in the reference deployment (`img-src 'self' data: blob: https://*.hf.space`). The hosted site serves them from its own address, which its policy already allows.
  - Code: the `media` and `showcase` modules and `core/images.py` in the backend; `components/media.tsx`, `components/icons.tsx`, `pages/public/Landing.tsx`, and `pages/company/Profile.tsx` in the frontend, and every page restyled. Tests: `backend/tests/test_pictures.py` (12 tests), the permission matrix (175 endpoints, 864 refused calls), and the browser tests, which now also check the landing page's width and contrast (the contrast check runs with animations off, so a card that fades in is measured as it settles). The user guide's screenshots were taken again.
- **Reason:** the owner's request: a site that looks finished and fits phones and large screens, a landing page in the style of professional networks instead of a bare sign-in form, and pictures of companies, students, and universities instead of text only.
- **Cost:** none. The pictures were drawn by scripts in the project; no paid image service was used.
- **Affected:**
  - SRS FR-VAC-02, NFR-PRV-04, Section 4.1, and Tables 2.3 and 4.1 (version 1.7). [Requirements status](Requirements_Status.md) regenerated.
  - Design document 2.2, 4.2, 4.3.1, 4.5, 5.5, 7.3, 8.1 – 8.3, and 9 (version 1.10).
  - API specification 1, 3.2, 3.21, and 3.22 (version 1.7).
  - [User guide](User_Guide.md) (version 1.1) and its screenshots; [Demonstration script](Demo_Script.md) (version 1.2); [Final report](Final_Report.md) (version 1.2); [Key results](Key_Results.md).
  - [README](../README.md), [deploy/README.md](../deploy/README.md), and [Deployment](Deployment.md) (version 1.5).
  - Not changed: the submitted course documents (SDD 1.1, STS 1.1, Mid Status Report 1.1). Figures 6a and 6d of the diagram pack do not show the new optional columns; Design 4.2 lists them.
- **Hosted site:** the change reaches https://internsync.tech after the server's next update (`git pull` and a rebuild) and one run of `python -m app.seed --showcase` ([deploy/README.md](../deploy/README.md), Updates).
- **Effect on schedule:** none.
- **Decision:** approved. SRS 1.7, design 1.10, API specification 1.7.

## CR-16 – Team of five members

- **Requested by:** Salam Alsaour, Dec 7, 2026, after removing Khalid Alajmi from the team table of the SDD (version 1.1, edited in Word).
- **Change:** no requirement changes. Khalid Alajmi is no longer a member of Group 3; the team has five members. His tasks move as follows:
  - Backend (database schema, authentication and role-based access control, approval workflow, the profile and vacancy API) and the SDD sections on data and security: Salam Alsaour.
  - Frontend screens for reports, evaluations, and the public certificate page: Ali Alghafly.
  - System design (T2): Ahmed Kanaan and Salam Alsaour. Validation of the state machines (SRS Table 6.5): Salam Alsaour.
  - STS test cases TC-01 – TC-10, TC-16 – TC-18, and NF-06 (authentication, access control, the permission matrix, organizations and verification, vacancies, applications, and placements): Salam Alsaour.
  - The effort estimate becomes about 400 person-hours (5 members × 8 hours × 10 weeks), constraint C-02.
- **Reason:** the owner's decision. The system was built in practice by one developer (SDD 2.2), so no delivered work changes hands.
- **Affected:**
  - [SPMP](Project_3_SPMP/InternSync_SPMP.md): team table, sub-teams, roles, T2, and the effort estimate (version 1.7 kept).
  - [SRS](Project_4_SRS/InternSync_SRS.md): team table, Tables 2.1 and 2.4 (C-02), and Table 6.5 (version 1.7). Word and PDF rebuilt in `Final_Submission/`.
  - [Mid Status Report](Project_5_Status_Report/InternSync_Mid_Status_Report.md): team table, T2, the SDD owner, the responsibilities, and the team note (version 1.1 kept). Word and PDF rebuilt.
  - [SDD](Project_6_SDD/InternSync_SDD.md): the effort figure of Table 3.2 in the Markdown and in the Word file (version 1.1 kept; the team table was already changed in Word). PDF rebuilt.
  - [STS](Project_7_STS/InternSync_STS.md): team table and the responsibilities of 9.1 (version 1.1 kept). Word and PDF rebuilt.
  - Not changed: the documents as submitted earlier (Proposal, SPMP 1.0, SRS 1.3, and the `old/` folders), which keep the team of their date.
- **Effect on schedule:** none.
- **Decision:** approved.

## CR-17 – The hosted server updates itself

- **Requested by:** Salam Alsaour, Dec 13, 2026, after finding that https://internsync.tech still ran the web app built on Nov 8, 2026, without the quick demo sign-in (CR-13) and the landing page (CR-15), because nobody had pulled and rebuilt it since.
- **Change:** no requirement changes.
  - `deploy/auto_update.sh` runs every 5 minutes from cron on the server. When `main` on GitHub has new commits, it pulls them (fast-forward only, so a file changed on the server is never overwritten), rebuilds and restarts what changed, restarts Caddy when its `Caddyfile` changed, waits for the API's health check, loads any new showcase data (`python -m app.seed --showcase`, which adds only what is missing), and removes the images the rebuild replaced.
  - A change that does not touch the site (documents, Markdown files, GitHub workflows) is only pulled. One run at a time. If a build fails, the site keeps running the previous version and that commit is not tried again; the next commit is.
  - The commit that went live is kept in `deploy/backups/deployed-commit`, and each update writes a few lines to `deploy/backups/update.log`.
  - Tested on a copy of the repository with stand-ins for Docker: the first run, nothing new, documents only, a code change, a `Caddyfile` change, a failed build and the commit after it, a file changed on the server, an API that does not start, and an update that changes the script itself. The health check was run against the API container, and the lock on Linux.
- **Reason:** a merge to `main` should reach the hosted site without waiting for someone to sign in to the server. The repository is public, so the server pulls without a password and no key to the server is kept on GitHub.
- **Setup on the running server (once, by Ahmed Kanaan):** `git pull`, then add the cron line of [deploy/README.md](../deploy/README.md), First Setup, step 7. The first run then rebuilds the site and loads the showcase data.
- **Cost:** none.
- **Affected:**
  - [deploy/README.md](../deploy/README.md): First Setup, step 7, and Updates.
  - [Deployment](Deployment.md) (version 1.6) and design document 3.3 (version 1.11).
  - [Final report](Final_Report.md) (version 1.4), [Final package](Final_Package.md), [Demonstration script](Demo_Script.md) (version 1.4), and the [README](../README.md), Status.
  - Not changed: the submitted course documents (SDD 1.1, STS 1.1, Mid Status Report 1.1).
- **Effect on schedule:** none.
- **Decision:** approved. Deployment 1.6, design 1.11.

## CR-18 – A clearer site: the student's journey, one acceptance at a time, and company ratings

- **Requested by:** Salam Alsaour, Dec 14, 2026, after going through the whole site before the final presentation. The quick sign-in was one long list; a newly registered student could not tell who approves the account; a student whom a company had accepted could still apply elsewhere; students could not see what earlier trainees thought of a company; the profile photo was in both the menu and the header; and a student who had finished the training saw "your account is not verified yet" and "browse all opportunities" instead of the certificate.
- **Change:** FR-ORG-02, FR-VAC-04, FR-VAC-06, FR-EVL-05, and FR-DSH-01 are extended; no requirement is added or removed.
  - **One acceptance at a time.** A student whom a company has accepted, or who has a placement in the cycle, cannot apply to further vacancies (`409 ALREADY_ACCEPTED` or `ALREADY_PLACED`). Accepting an applicant withdraws the student's other submitted applications at once, with the new reason `accepted_elsewhere` (migration 0008), and tells the student which company accepted them. A company cannot accept a student whom another company has already accepted (`409 STUDENT_ALREADY_ACCEPTED`). The vacancies page then says why applying is closed and hides the Apply button and the ranked list. A verified student who is not enrolled in an open cycle gets `NOT_ENROLLED`, which says that the college's coordinator enrols students. The way out of an acceptance is unchanged: the Coordinator confirms the placement and may cancel it with a reason (FR-VAC-08).
  - **Company ratings for students.** Students who browse vacancies see, for each company, the averages of its four ratings by earlier trainees, the share who would recommend it, and the number of answers, once at least 3 students have answered (new setting `feedback.public_min_answers`), so that no single answer can be read from them. Comments and names are never shown, and the company does not see the ratings; the Coordinator still sees each answer. The evaluation form tells the student so.
  - **The student's journey.** The student's home page shows the training journey in five steps (verified, applying, accepted, in training, completed), the current stage, who acts next, and only the counts of that stage. A pending student sees the name of the college's coordinator; an accepted student sees the company and the next step; a student in training sees both supervisors and the dates; a student who finished sees the certificate first, with the final grade, the PDF, and the link that checks it. The menu follows the stage: Vacancies while the account waits for verification or enrolment, Vacancies and My applications while searching, My applications once accepted, My training and the evaluation of the company during and after the training. A training that ends in a cycle that is still open does not reopen the search.
  - **Who approves an account.** The registration form says who reviews each kind of account: the Coordinator of the student's college, or the Platform Admin for coordinators and companies. It warns a student who chooses a college that has no verified Coordinator yet (in the demo data only the College of Computer Science and Information Technology has one). A student's verification page and home page name the reviewer.
  - **The user in the header.** The user's photo, name, and role are shown only in the header, and a click opens the student's profile and CV, or a new account page for the other roles (photo, names, email, role, organization, and verification status). The menu no longer has its own photo or a "My profile and CV" item.
  - **Quick demo sign-in.** The login page groups the demo accounts in four tabs: students (by stage of the journey), companies (the manager and supervisors of each company), the university (the college's Coordinator and academic supervisors), and the platform. Each account shows its organization and role. The manager of every company is listed, so all ten companies can be shown. `python -m app.seed --showcase-logins` gives each showcase Company Admin that has no password a random one and prints them as one line for `DEMO_PASSWORDS`, so the hosted site can offer them too; no password is kept in the repository.
  - Code: `dashboard/journey.py`, `evaluations/feedback.py` (`company_rating`), `vacancies/service.py` (the checks and the automatic withdrawal), `seed_showcase.py` (`showcase_logins`), and migration 0008 in the backend; `pages/student/Journey.tsx`, `pages/student/Rating.tsx`, and `pages/shared/Account.tsx`, and the changed `Layout.tsx`, `Home.tsx`, `Vacancies.tsx`, `Recommended.tsx`, `Register.tsx`, `Verification.tsx`, and `Login.tsx` in the frontend. Tests: `backend/tests/test_journey.py` (9 tests, named after the requirements they check), the changed notification, vacancy, and picture tests, and the unit tests of the sign-in list. Results on Dec 14, 2026, on fresh demo data: 224 backend tests passed with 96% of the code covered, 27 frontend unit tests passed, and the 34 browser tests passed on Chromium, WebKit, and two phone sizes (18 skipped by design); the 17 screenshots of the user guide were taken again.
- **Reason:** the owner's request to make the site realistic and easy to present: a rule that matches how training works (one accepted offer per student), the information students need to choose a company, and pages that show only what matters at each stage.
- **Cost:** none.
- **Affected:**
  - [SRS](Project_4_SRS/InternSync_SRS.md) FR-ORG-02, FR-VAC-04, FR-VAC-06, FR-EVL-05, FR-DSH-01, UC-05, UC-06, UC-14, Section 4.1, Tables 2.3 and 4.1, and Figure 6.2 (version 1.8). [Requirements status](Requirements_Status.md) regenerated.
  - [Design document](Design/InternSync_Design.md) 2.2, 4.2, 4.3.4, 4.3.6, 4.4, 5.1, 5.7, 8.1, and 8.3, and Table 4.1 (version 1.12); Figure 4d of the [diagram pack](InternSync_Diagrams/README.md) redrawn (version 1.4).
  - [API specification](Design/InternSync_API_Spec.md) 3.1, 3.2, 3.6 – 3.8, 3.14, 4.10, and 5 (version 1.8).
  - [User guide](User_Guide.md) (version 1.2), [Demonstration script](Demo_Script.md) (version 1.5), [Final report](Final_Report.md) (version 1.5), [Final package](Final_Package.md), [Key results](Key_Results.md), the [final presentation](Presentation/README.md) (slide 9, also in the Claude deck), the [README](../README.md), and [deploy/README.md](../deploy/README.md), Quick Demo Sign-In.
  - Not changed: the submitted course documents (SDD 1.1, STS 1.1, Mid Status Report 1.1). Their state machine of applications keeps the same states; the new reason for a withdrawal is described in the design document.
- **Hosted site:** the change reaches https://internsync.tech with the server's automatic update (CR-17); the API applies migration 0008 when it starts. To list every company's manager in the quick sign-in there, run `--showcase-logins` once, put its line in `DEMO_PASSWORDS` in `deploy/.env`, and rebuild the web container ([deploy/README.md](../deploy/README.md), Quick Demo Sign-In).
- **Effect on schedule:** none.
- **Decision:** approved. SRS 1.8, design 1.12, API specification 1.8.

## CR-19 – Quick demo sign-in on the local copy only

- **Requested by:** Salam Alsaour, Dec 14, 2026, before the final presentation: the hosted site should look like the real product, so its login page should not list demo accounts.
- **Change:** this reverses the part of CR-13 that put the quick demo sign-in on the hosted site; no requirement is added or removed.
  - The quick demo sign-in card is shown only by the development server (`npm run dev`, as in `docker compose up`), with every demo account and the shared demo password. A production build, such as https://internsync.tech, has no card, so its users type their email and password.
  - The hosted passwords are no longer in the web app (`HOSTED_PASSWORDS` is removed from `frontend/src/lib/demo.ts`), and the build settings `DEMO_LOGIN` and `DEMO_PASSWORDS` are removed from `deploy/web.Dockerfile`, `deploy/docker-compose.prod.yml`, and `deploy/.env.example`. An older `deploy/.env` that still sets them does no harm.
  - The hosted demo accounts and their passwords stay as they are and stay listed in the README, by the owner's decision of CR-13. `python -m app.seed --showcase-logins` still gives the showcase Company Admins a password; it now prints them for the team instead of for `DEMO_PASSWORDS`.
  - Code: `frontend/src/lib/demo.ts` (`demoAccounts` offers the accounts only in development), `vite-env.d.ts`, `Login.tsx` (comment), and the wording of `seed.py` and `seed_showcase.py`. Tests: `frontend/src/lib/demo.test.ts` now checks that a production build offers no account and that the web app holds no hosted password (6 tests, 25 frontend unit tests in all).
- **Reason:** the owner's decision. The demonstration runs on the local copy, where the quick sign-in stays; the hosted site is the product as a real user would see it.
- **Cost:** none.
- **Affected:**
  - [README](../README.md) (the hosted demo accounts), [deploy/README.md](../deploy/README.md), Quick Demo Sign-In, and `deploy/.env.example`.
  - [Demonstration script](Demo_Script.md) (version 1.6), [User guide](User_Guide.md) (version 1.3), [Final report](Final_Report.md) (version 1.6), [Final package](Final_Package.md), and [Key results](Key_Results.md).
  - Not changed: the SRS, the design documents, and the API specification, which do not describe the quick sign-in, and the submitted course documents (SDD 1.1, STS 1.1, Mid Status Report 1.1).
- **Hosted site:** the change reaches https://internsync.tech with the server's automatic update (CR-17), which rebuilds the web app without the card. Nothing has to be run by hand.
- **Effect on schedule:** none.
- **Decision:** approved.
