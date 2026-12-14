# InternSync

One platform for cooperative and summer training: universities and their colleges, training companies, and students. Students register and are verified, build a profile from their CV, apply to vacancies, and submit weekly and final reports; companies publish vacancies and review applicants; academic supervisors review reports; coordinators run the training cycles and placements. The interface is in Arabic (right to left) and English.

CSC 305 – Software Engineering, Imam Abdulrahman Bin Faisal University, Semester 1 – 2026/2027, Group 3. The project documents (SPMP, SRS, design, API specification, increment reports) are in [docs](docs/README.md).

## Status

- **Increment 1** is built and tested ([test report](docs/Increments/Increment_1/04_Test_Report.md)): accounts and verification, organizations, training cycles, profiles with CV skill extraction, vacancies and placements, weekly and final reports, and the audit log.
- **Increment 2** is built and tested ([test report](docs/Increments/Increment_2/04_Test_Report.md)): AI matching of students to vacancies with a development plan, weekly attendance, company evaluations, grades with approval, and dashboards for every role.
- **Increment 3** is built and tested ([test report](docs/Increments/Increment_3/04_Test_Report.md)): similarity detection between reports of one university, notifications (in-app, email, web push) with reminders and escalations, Excel and PDF exports with Arabic text, an installable app that opens offline, the history of reports, evaluations, and grades, and role transfers.
- **Increment 4** is built and tested ([test report](docs/Increments/Increment_4/04_Test_Report.md)): completion certificates with a QR code and a public check page, the student's evaluation of the company and the job-offer survey, the leniency alert, anonymization of closed cycles after the retention period, and an offline mode (pages opened earlier stay readable, drafts typed offline are saved when the connection returns). The release checks ran: browser tests on three engines, the ZAP scan, a load test, and held-out AI sets. User acceptance testing is prepared ([plan](docs/Increments/Increment_4/05_UAT_Plan.md)).
- **Increment 5** prepares the final delivery: the [final report](docs/Final_Report.md), the [requirements status](docs/Requirements_Status.md), the [user guide](docs/User_Guide.md), the [demonstration script](docs/Demo_Script.md), the [presentation](docs/Presentation/README.md), and the submission files in `docs/Final_Submission/`, listed item by item in the [final package](docs/Final_Package.md). On phones the menu now folds behind a button.
- **Interface refresh (CR-15):** a public landing page with the training companies, their open opportunities, and the universities; photos of people, and logos and cover pictures of companies and universities; a company profile page; every page restyled for phones and for large screens up to 2K.
- **A clearer site (CR-18):** the student's home page and menu follow the training journey (verified, applying, accepted, in training, completed), and a student who finished sees the certificate first; a student holds one acceptance at a time, so an acceptance withdraws the other applications and closes applying; students see the anonymous ratings of each company by earlier trainees; registration says who approves the account; the user's photo and name sit in the header and open the user's own page; the quick demo sign-in groups every account by organization and role.
- **Quick sign-in on the local copy only (CR-19):** the login page of the hosted site has no quick demo sign-in; its demo accounts sign in with the email and password listed below.
- **Results:** every measured result of the project is in [docs/Key_Results.md](docs/Key_Results.md).
- **Deployment:** the system is live at https://internsync.tech, on one self-hosted server (AWS Lightsail) with HTTPS ([deploy/README.md](deploy/README.md), CR-14). It updates itself within 5 minutes of a merge to `main` (CR-17). The zero-cost reference deployment stays prepared as the alternative ([docs/Deployment.md](docs/Deployment.md)).

## Run Locally

Needs Docker Desktop.

```bash
docker compose up -d --build
docker compose exec api python -m app.seed --demo
```

| **Service** | **Address** |
|:---|:---|
| Web app | http://localhost:5173 |
| API and its documentation | http://localhost:8000/api/v1/docs |
| Mailpit (every email sent by the app lands here) | http://localhost:8025 |
| PostgreSQL | `localhost:5433`, user, password, and database `internsync` |

The first build downloads the embedding model into the API image (the image is about 3 GB). For a smaller image without it, which uses basic matching, build with `docker compose build --build-arg WITH_AI=0 api`.

The demo command adds one account per role, all with the password `Demo-2026-pass` (local use only; refused when `ENV=production`):

| **Role** | **Email** |
|:---|:---|
| Platform Admin | `admin@internsync.example` |
| Coordinator | `coordinator@iau.edu.sa` |
| Academic supervisor | `f.alharbi@iau.edu.sa` |
| Company Admin | `sara@nakheel.example` |
| Company supervisor | `omar@nakheel.example` |
| Student (placed, with report slots) | `s1@iau.edu.sa` |
| Student (accepted, waiting for placement) | `s2@iau.edu.sa` |
| Student (not applied yet) | `s3@iau.edu.sa` |
| Former student of a closed spring cycle, with an accepted week 1 report | `s0@iau.edu.sa` |
| Former student of the closed summer 2025 cycle, Final grade, no certificate or answers yet | `s10@iau.edu.sa` |
| Students who have applied to the showcase companies | `s4@iau.edu.sa` to `s8@iau.edu.sa` |
| More former students of the summer 2025 cycle | `s11@iau.edu.sa` (certificate issued) to `s17@iau.edu.sa` |
| Company Admins of the eight showcase companies, one each | for example `rana@qimam.example`; all are in the local quick demo sign-in |

The summer 2025 cycle (closed 13 months ago) holds eight former students with Final grades, one certificate, answers to the evaluation of the company and the survey, and five generous final evaluations at one company. Its statistics page shows the leniency alert and the job-offer rate, and its retention period has ended, so the coordinator can show the anonymization. The certificate can be checked at http://localhost:5173/verify.

The demo command also loads the showcase (CR-15): eight more verified companies with 20 open vacancies, each company with a logo, a cover picture, and a description, and photos for the demo accounts and pictures for the two universities. The web app opens on the landing page, which shows them; "Sign in" is at the top. Every picture was made for the project at no cost: the logos are drawn as SVG, and the photos and campus pictures are illustrations of people and places that do not exist. `python -m app.seed --showcase` loads the same companies, vacancies, and pictures without the demo accounts and is allowed in production; its Company Admins get no password, so nobody can sign in with them, until `python -m app.seed --showcase-logins` gives each of them a random one (CR-18, [deploy/README.md](deploy/README.md)).

The login page also has a **Quick demo sign-in** card: one click signs in as any demo account (CR-13). The accounts are grouped in four tabs: Students (by stage: in training, accepted, applied, not applied, finished), Companies (the manager and the supervisors of each company), University (the college's coordinator and academic supervisors), and Platform. Each card shows the person's organization and role (CR-18). The card is on the local copy only, the development server of `docker compose up`, and uses the password above; the hosted site has none (CR-19).

The hosted site, https://internsync.tech, has the same demo accounts with their own passwords. They are public on purpose: this is a course project with synthetic data and no real users (CR-13). Type the email and the password on the hosted login page, which has no quick sign-in (CR-19).

| **Role** | **Email** | **Password on internsync.tech** |
|:---|:---|:---|
| Coordinator | `coordinator@iau.edu.sa` | `O3geI2lpH7xrAX` |
| Academic supervisor (Dr. Faisal Al-Harbi) | `f.alharbi@iau.edu.sa` | `otpXqpi6kHeiQX` |
| Academic supervisor (Dr. Noura Al-Dossary) | `n.aldossary@iau.edu.sa` | `p7JIjnPZQwE8rk` |
| Company Admin (Sara Al-Zahrani, Nakheel) | `sara@nakheel.example` | `S9WXgiTiBd0axw` |
| Company supervisor (Omar Al-Otaibi, Nakheel) | `omar@nakheel.example` | `NBJ7CMBF0n3FQu` |
| Company Admin (Majed Al-Rashid, Gulf Logistics) | `majed@gulf-logistics.example` | `FulI2Y2iTC4iOU` |
| Student, placed (Abdullah Al-Shehri) | `s1@iau.edu.sa` | `Y12lynZxCihsaW` |
| Student, accepted, waiting (Reem Al-Mutairi) | `s2@iau.edu.sa` | `yvYAct6G2aUSfx` |
| Student, not applied (Khalid Al-Ghamdi) | `s3@iau.edu.sa` | `EkVffZC7p8wWyw` |
| Former student, earlier cycle (Yousef Al-Qahtani) | `s0@iau.edu.sa` | `fvE3tlNhwjGNtM` |
| Former student, summer 2025 (Fahad Al-Dosari) | `s10@iau.edu.sa` | `jnmtrXZSTcH69I` |
| Former student, summer 2025 (Lama Al-Harbi) | `s11@iau.edu.sa` | `7MDjWELaJyC3Qf` |
| Former student, summer 2025 (Majed Al-Shammari) | `s12@iau.edu.sa` | `dcfojY18uSpSg2` |
| Former student, summer 2025 (Nouf Al-Qahtani) | `s13@iau.edu.sa` | `x81HEcGwRyeL8s` |
| Former student, summer 2025 (Turki Al-Anazi) | `s14@iau.edu.sa` | `BjllQie3kRPK0x` |
| Former student, summer 2025 (Hessa Al-Mutairi) | `s15@iau.edu.sa` | `zHHL1QTKDvLjS8` |
| Former student, summer 2025 (Saud Al-Zahrani) | `s16@iau.edu.sa` | `fmGjEI9dJnkcE5` |
| Former student, summer 2025 (Amal Al-Ghamdi) | `s17@iau.edu.sa` | `fCZPDojIQGJ8LQ` |

The hosted Platform Admin's password is not listed; it stays with the team. The managers of the eight showcase companies have no password there until the server's operator runs `--showcase-logins`, which gives each a random one for the team ([deploy/README.md](deploy/README.md), Quick Demo Sign-In).

In development the sidebar shows a demo clock that moves the server's time forward by a day or a week, to show late and missing reports.

To show a similarity flag, sign in as `s1@iau.edu.sa` and submit a weekly report whose "tasks performed" begins with the former student's paragraph:

> This week I worked on the order service of the e-commerce platform. I wrote a new endpoint that returns the order history of a customer with pagination and filters by date and status. To make the query fast I added a composite index on the customer and created date columns, which reduced the response time from two seconds to about two hundred milliseconds.

The academic supervisor (`f.alharbi@iau.edu.sa`) then sees the flag on the dashboard and the passages side by side on the report.

The installable app runs from a production build (`npm run build` then `npm run preview` in `frontend/`, at http://localhost:4173). Offline, pages opened earlier in the session stay readable and report drafts are kept on the device; the development server shows the same while the window stays open. For web push, add a key pair to `.env`: `python -m app.cli vapid-keys` prints one.

Without the demo data, create the first Platform Admin with:

```bash
docker compose exec api python -m app.cli create-platform-admin --email admin@example.org --name-en "Platform Admin" --name-ar "مشرف المنصة"
```

## Develop and Test

Backend (Python 3.11, from `backend/`):

```bash
python -m venv .venv
.venv/Scripts/pip install -r requirements-dev.txt     # .venv/bin/pip on Linux and macOS
docker compose up -d db mailpit
.venv/Scripts/alembic upgrade head
.venv/Scripts/python -m uvicorn app.main:app --reload
.venv/Scripts/ruff check app tests alembic scripts
.venv/Scripts/pytest --cov=app
```

The tests use their own database, `internsync_test`, created on first use. They use a small stand-in for the embedding model. To run the API with the real model, also install `requirements-ai.txt` (CPU PyTorch and sentence-transformers); without it the API uses basic matching.

The AI evaluation (skill extraction and matching on a labelled synthetic set) runs from the repository root with the backend's Python:

```bash
backend/.venv/Scripts/python ai-eval/evaluate.py            # with the model
backend/.venv/Scripts/python ai-eval/evaluate.py --basic    # rules only
backend/.venv/Scripts/python ai-eval/evaluate.py --heldout  # the held-out sets, never used to choose a setting
```

The release checks run against the Docker stack on its own database (`docker-compose.check.yml`), so the demo data stays as it is:

```bash
docker compose -f docker-compose.yml -f docker-compose.check.yml up -d db
docker compose exec db psql -U internsync -d postgres -c "CREATE DATABASE internsync_check"
docker compose -f docker-compose.yml -f docker-compose.check.yml up -d --build api web
docker compose exec api python -m app.seed --demo
cd frontend && npx playwright install && npx playwright test          # browser tests
locust -f backend/loadtest/locustfile.py --host http://localhost:8000 --headless -u 50 -r 5 -t 5m
```

The ZAP scan is the `security-scan.yml` workflow (Actions, Security scan, Run workflow); its commands also run locally with Docker.

Frontend (Node 22, from `frontend/`):

```bash
npm ci
npm run dev            # http://localhost:5173, API calls go to http://localhost:8000
npx tsc -b && npx vitest run && npx vite build
```

After an API change, refresh the generated types:

```bash
python ../backend/scripts/export_openapi.py src/api/openapi.json
npm run gen:api
```

CI (GitHub Actions) runs the same checks on every pull request.

## Repository

| **Folder** | **Contents** |
|:---|:---|
| `backend/` | FastAPI application, Alembic migrations, seed data, tests (with the permission matrix), scripts |
| `frontend/` | React, TypeScript, and Tailwind web app with Arabic and English texts |
| `ai-eval/` | Labelled synthetic profiles, vacancies, and reports (the tuning sets and the held-out sets), and the evaluation script |
| `frontend/e2e/` | Browser tests (Playwright) |
| `backend/loadtest/` | Load test (Locust) |
| `.github/workflows/` | CI with the browser tests, the weekly security scan, and the deployment, keep-alive, and backup workflows ([docs/Deployment.md](docs/Deployment.md)) |
| `docs/` | Project documents in Markdown and their submitted snapshots; [Key_Results.md](docs/Key_Results.md) |
| `docker-compose.yml` | Database, API, web app, and Mailpit for local use and the demo; `docker-compose.check.yml` for the release checks |
