# InternSync – Final Demonstration Script

**Version 1.6 · Dec 14, 2026 · Milestone M7 (Dec 15, 2026)**

A 15-minute demonstration that shows one function of each increment, on the local Docker stack with fresh demo data. All demo accounts use the password `Demo-2026-pass`.

## 1. Preparation (the day before and 30 minutes before)

1. **Fresh demo data.** These commands delete everything stored in the local demo and load the demo data again:

   ```bash
   docker compose down
   docker volume rm internsync_db-data internsync_file-data
   docker compose up -d --build
   docker compose exec api python -m app.seed --demo
   ```

2. **Wait for the model.** The API log shows `embedding model loaded` (about 15 s after start): `docker compose logs api | findstr "model loaded"`.
3. **Browser windows** (one per role, so nobody signs in during the demo):
   - a normal window for the student;
   - private windows for the academic supervisor and the coordinator;
   - a second browser for the company.

   Set each to the language of the audience. If a window signs out, the **Quick demo sign-in** card on the login page signs in again with one click (CR-13), without typing a password; its tabs group the accounts into students, companies, university, and platform, each with its organization and role (CR-18). The card is on the local copy only (CR-19): if the demonstration runs on https://internsync.tech, sign in by typing the hosted accounts of the README.
4. **A phone** on the same Wi-Fi network, to scan the certificate's QR code. Find the laptop's address with `ipconfig`; the phone opens `http://<address>:5173`.
5. **Copy to the clipboard** the former student's paragraph (README, "To show a similarity flag").
6. **Open beside the demo:**
   - [Key_Results.md](Key_Results.md) for the numbers;
   - the slides: `Final_Submission/InternSync_Final_Presentation.pptx` (with the speaker notes) or the PDF beside it, which need no internet.

## 2. The Demonstration (15 minutes)

| **Time** | **Who** | **What to show** | **What to say** |
|:--:|:---|:---|:---|
| 0:00 | – | Slides 1–4, then the landing page at http://localhost:5173: the companies with their logos and open vacancies, and the universities | The problem, the five users, and the solution in one picture; one platform for many universities and companies (CR-15) |
| 2:00 | Student still applying, `s8@iau.edu.sa` (Hind Al-Otaibi) | Home: the training journey at "Applying". Training opportunities, "Recommended for me": the fit score, matched and missing skills, the Advisory label. On the second vacancy, Data Analyst Trainee at Nakheel: the rating by earlier trainees (4.5/5 from 4 answers), then "Development plan" for the missing skill, Power BI (a one-week course) | Matching uses a multilingual model on our own server; it advises, the student decides (Increment 2). The ratings are anonymous averages, shown from 3 answers; comments stay with the coordinator (CR-18) |
| 3:30 | Student in training, `s1@iau.edu.sa` | Home: the journey at "Training" with both supervisors; the menu has no vacancies any more. My training: open this week's report, paste the former student's paragraph into "Tasks performed", fill the rest, Submit | The screens follow the student's stage (CR-18). Deadlines in Riyadh time; Late is computed by the server (Increment 1) |
| 4:30 | Academic supervisor `f.alharbi@iau.edu.sa` | Home: the similarity flag; open the report: score, passages side by side; record "Overlap confirmed" with a comment | Compared only with reports of the same university; advisory (Increment 3) |
| 6:00 | Company `sara@nakheel.example` | Optional, 20 s: Vacancies, the applicants of Software Developer Trainee: accept Hind Al-Otaibi; her application to Shifa Health Systems is withdrawn at once, and her vacancies page now says that applying is closed. Trainees, then the trainee: record this week's attendance, open the periodic evaluation on the rubric | One acceptance at a time: an accepted student cannot apply elsewhere (CR-18). One rubric for every company (Increment 2) |
| 7:00 | Coordinator `coordinator@iau.edu.sa` | Cycles, Summer 2025 (demo), Statistics: the leniency alert, the job-offer rate, the companies' ratings | Information for the coordinator only; the company never sees the students' answers (Increment 4) |
| 8:30 | Coordinator | Certificates: open Lama Al-Harbi's certificate PDF; scan its QR code with the phone: Valid, no grade. If time allows, sign in as Lama (`s11@iau.edu.sa`): her home page shows the certificate first | Code of 128 random bits; the public page never shows the grade |
| 9:30 | Coordinator | Exports: the grade sheet in Excel and PDF (Arabic names joined correctly) | 100 students in about 1 s (Excel) and 2–5 s (PDF) |
| 10:30 | Student (phone or the student window) | Turn off Wi-Fi (or the browser's offline mode): the saved copy with its time; type next week's report; turn Wi-Fi on: the draft is saved | Offline mode (CR-10); submitting still needs the connection |
| 11:30 | Coordinator | The summer cycle page, Data retention: the counts, then "Anonymize personal data"; the statistics stay the same | Privacy after the retention period (NFR-PRV-04) |
| 12:30 | – | Slides on quality, AI accuracy, and speed (Key Results) | 224 automated backend tests, 864 refused permission checks, the honest held-out result |
| 14:00 | – | Lessons, open items, thanks | UAT and the uptime of the hosted system are the open items |

## 3. If Something Fails

| **Problem** | **What to do** |
|:---|:---|
| Docker Desktop does not start | Quit it fully, then start it again. If it reports a socket file that "cannot be accessed by the system", move the folder named in the message aside (for example `%LOCALAPPDATA%\Docker\run`) and start again. **Never choose "Reset to factory defaults" before the demo:** it deletes the demo data |
| The similarity result shows "pending" | The model is still loading; wait 30 s and reload. The retry job also runs every 5 minutes |
| No network for the phone | Show the certificate page in a laptop browser at `/verify` and type the code |
| The anonymization was already run | Show the cycle's statistics and the anonymized names instead; reset the data after the demo |
| A screen is in the wrong language | The language button at the top switches it for that account |

## 4. Likely Questions

| **Question** | **Where the answer is** |
|:---|:---|
| How do you know the matching works? | Key Results, Section 3; [Increment 2 test report](Increments/Increment_2/04_Test_Report.md), Section 5 |
| What does the similarity check miss? | Reworded copies: Key Results, Section 3; [Increment 4 test report](Increments/Increment_4/04_Test_Report.md), Section 5 |
| How is access controlled? | Design 7.2 and the permission matrix (175 endpoints × every role) |
| What does it cost to run? | Nothing: [Deployment](Deployment.md), Section 7 |
| What changed from the plan? | [Change requests](Change_Requests.md) CR-01 to CR-19; [Final report](Final_Report.md), Section 5 |
| Who approves a new account? | A student: the coordinator of the student's college; a coordinator or a company: the Platform Admin. The registration form and "My verification" say so (CR-18) |
| Can an accepted student apply elsewhere? | No: one acceptance at a time; the acceptance withdraws the other applications, and the coordinator may later cancel a placement with a reason (CR-18) |
| Which requirements are tested? | [Requirements status](Requirements_Status.md) |

## 5. Recording the Demonstration Video

If a video of the demonstration is asked for, record Section 2 from 2:00 to 12:30 (the system, without the slides), about 10 minutes:

1. **Prepare** as in Section 1, with fresh demo data, the screen at 1920 × 1080, and notifications turned off (Windows: Focus).
2. **Record the screen with the voice.** On Windows: the Snipping Tool's video mode (Windows + Shift + R) or the Xbox Game Bar (Windows + Alt + R, one window at a time); OBS Studio (free) records the whole screen with the microphone.
3. **Follow the rows of Section 2** and say the "What to say" column. Show the phone step by holding the phone to a webcam, or check the certificate at `/verify` in a browser.
4. **Save** as MP4, named `InternSync_Demo_Video.mp4`. If it is too large for the submission system, upload it as unlisted to a video site or to a shared drive and put the link in the submission.

## Revision History

| **Version** | **Date** | **Description** |
|:--:|:--:|:---|
| 1.0 | Oct 29, 2026 | First version |
| 1.1 | Dec 7, 2026 | Quick demo sign-in on the login page (CR-13); rehearsed on fresh demo data on Dec 7 |
| 1.2 | Dec 7, 2026 | The demonstration opens on the landing page (CR-15); figures updated |
| 1.3 | Dec 13, 2026 | The slides from `Final_Submission/`; Section 5, recording the demonstration video |
| 1.4 | Dec 13, 2026 | Change requests up to CR-17 in the questions table |
| 1.5 | Dec 14, 2026 | CR-18: the Recommended tab shown by a student who is still applying (`s8`), the student's journey, one acceptance at a time, and the companies' ratings; two questions added |
| 1.6 | Dec 14, 2026 | CR-19: the quick demo sign-in is on the local copy only |
