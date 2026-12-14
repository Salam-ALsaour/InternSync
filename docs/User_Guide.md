# InternSync – User Guide

**Version 1.3 · Dec 14, 2026 · for the system as delivered in Increment 4, with the changes of CR-15, CR-18, and CR-19**

This guide shows how each of the five roles uses InternSync. The screenshots come from the demo data in English. They are taken again by `npx playwright test -c playwright.guide.config.ts` in `frontend/` after any change. Every screen also exists in Arabic, right to left.

## 1. Getting Started (all roles)

![Sign-in page](User_Guide/01-sign-in.png)

1. **Open the app.**
   - The hosted system is at https://internsync.tech; in the local demo it is at http://localhost:5173.
   - The first page presents InternSync: the training companies with their open opportunities, and the universities. "Sign in" and "Join now" are at the top.
   - On a phone, open the address and choose "Add to Home Screen" to install InternSync as an app.
   - In a local demonstration copy (not on the hosted site, CR-19), "Quick demo sign-in" under the form signs you in as any demo account with one click. Choose a group (Students, Companies, University, or Platform), then a person; each card shows the person's organization and role, and students are listed by their stage.
2. **Choose your language** with the button at the top: العربية or English. The choice is saved with your account.
3. **Sign in** with your email and password. A new account first shows the privacy notice, which you accept once.
4. **New accounts:**
   - Students, coordinators, and companies register from "Create an account" and are verified:
     - students by their college's coordinator;
     - coordinators and companies by the Platform Admin.
   - The form says who will review your request. If your college has no coordinator on InternSync yet, it warns you: your request waits until the college's coordinator joins.
   - Until then you can sign in and see your request under "My verification", which names the reviewer. A rejection gives the reason, and you can send a corrected request.
   - Supervisors are invited by email.
5. **Home** lists what needs your attention, with a count and a link for each item. The bell at the top shows your notifications; they also arrive by email and, if you allow it, as phone notifications.
6. **Session:** you are signed out after 30 minutes without activity, and when you choose "Log out".
7. **On a phone,** the menu is folded behind the "Main menu" button at the top.
8. **Your photo and your page:** your photo (or your initials), name, and role are at the top of every page. Select them to open your own page: students their profile and CV, everyone else their account page with their details. Add, change, or remove your photo there (PNG, JPEG, or WebP, up to 5 MB). It is shown next to your name to the people who work with you. The picture is resized and its hidden details, such as where it was taken, are removed.

**Without a connection** the app still opens:

- Pages you opened earlier in the same window show their saved copy, with its time.
- Text you type into a report or an evaluation is kept on the device and saved as a draft when the connection returns.
- Submitting needs the connection.
- Signing out deletes everything kept on the device.

![Offline on a phone](User_Guide/16-phone-offline.png)

## 2. Student

Your home page shows your **training journey** in five steps: account verified, applying, accepted, training, and completed. It says where you are, who acts next, and what you can do now. The menu shows only the pages of your stage, so a step that is over disappears.

**Before the training**

1. **Verification:** your college's coordinator verifies your account and enrols you in the training cycle; your home page names the coordinator. Meanwhile you can complete your profile and look at the vacancies.
2. **Profile and CV:** open it from your photo at the top. Add your photo, enter your academic data, and upload your CV (PDF or Word). The system suggests the skills it finds; confirm or correct them.
3. **Training opportunities, "Recommended for me" tab:**
   - the vacancies open to you, ranked by fit;
   - the skills you match and the ones you miss;
   - a development plan for the missing skills;
   - what earlier trainees thought of each company: the average of their ratings out of 5 and the share who would recommend it. It is shown once at least 3 trainees have answered, without names or comments; open a vacancy to see the four ratings.

   The ranking is advisory; apply to the ones you choose (at most 5 active applications).

   ![Recommended vacancies](User_Guide/03-student-recommended.png)
4. **My applications:** follow each application. When a company accepts you, your other applications are withdrawn and you cannot apply to other vacancies: one acceptance at a time. The coordinator then confirms the placement and assigns your academic supervisor.

**During the training**

![Student home](User_Guide/02-student-home.png)

Your home page shows the company, both supervisors, and the training dates.

1. **My training:**
   - Open the week's report.
   - Fill in the four parts and add up to 3 attachments.
   - Choose "Submit" before the deadline (the time is Riyadh time). "Save draft" keeps your text without sending it.
   - A report sent after the deadline is marked Late.
2. **Revisions:** if your supervisor asks for a revision, you see the comment; correct the report and submit it again.
3. **Attendance and evaluations:** your attendance and the periodic evaluation appear in the same place. The final evaluation and the grade appear when the grade is Final.

![Writing a weekly report](User_Guide/04-student-report.png)

**After the training**

1. **Evaluate my training:** rate the company on four points, say whether you would recommend it, and say whether it offered you a job. Your name and your comment are seen only by the coordinator, never by the company. Your ratings join the anonymous averages that later students see once at least 3 trainees have answered.
2. **Certificate:** once your grade is Final, the coordinator issues your completion certificate. It is the first thing on your home page, with your final grade, the PDF, and the page where anyone can check it.

![Evaluating the training company](User_Guide/05-student-feedback.png)

![The certificate first on the home page of a student who finished](User_Guide/17-student-certificate-first.png)

## 3. Company Supervisor and Company Admin

1. **Company profile:** the Company Admin adds the company's logo and a cover picture (such as the office or the building), chooses the industry, and writes a short description; the city and the website are here too. Students see the logo and the description with every vacancy. Other supervisors see the page without editing it.
2. **Vacancies:** create a vacancy with its skills, majors, seats, and deadline, and publish it. The Company Admin also manages the company's supervisors (Team).
3. **Applicants:** review applicants with their photo, fit, and skills, and accept or decline. Accepting a student withdraws the student's other applications; a student whom another company has already accepted cannot be accepted. The students' ratings of your company are anonymous, and you do not see them.
4. **Trainees:**
   - Open a trainee to see their reports (read only).
   - Record each week's attendance ("Full attendance" is one click).
   - Fill in the periodic and final evaluations on the cycle's rubric (1 to 5 per criterion, with a comment).
   - A submitted evaluation is locked; only the coordinator can reopen it, once.

![Trainees](User_Guide/06-company-trainees.png)

![Weekly attendance](User_Guide/07-company-attendance.png)

![Evaluation on the rubric](User_Guide/08-company-evaluation.png)

## 4. Academic Supervisor

1. **My students:** open a submitted report and choose "Accept the report" or "Request a revision" with a comment. You can also comment without a decision.
2. **Similarity:**
   - A flagged report shows the overlap with an earlier report of your university, the passages side by side, and the Advisory label.
   - Record your decision ("No issue" or "Overlap confirmed") with a comment; the report's status does not change by itself.
3. **Grades:**
   - The checklist shows what is missing.
   - When everything is in, enter your components and submit the grade to the coordinator.

![A flagged report](User_Guide/09-academic-similarity.png)

## 5. Coordinator

![Coordinator home](User_Guide/10-coordinator-home.png)

1. **Students and verification:** approve students, which enrols them in a cycle. The registration form tells students of your college that you review their requests, and their pages show your name.
2. **Training cycles:**
   - Create a cycle with its weeks, report deadline, grade weights, and rubric.
   - Close it at the end.
   - The **Statistics** tab shows:
     - submissions, attendance, and evaluations per company;
     - the leniency alert for a company whose final evaluations are well above the cycle mean;
     - the job-offer rate;
     - the students' evaluation of the companies.

   ![Cycle statistics](User_Guide/11-coordinator-cycle-statistics.png)
3. **Placements:** confirm accepted applications and assign the academic supervisor.
4. **Grades:** approve submitted grades (one by one or together), return them with a comment, or reopen a Final grade with a reason.
5. **Certificates:**
   - On a student's grade page, issue the certificate once the grade is Final. The PDF has a QR code that opens the public check.
   - Revoke it with a reason if needed.
   - The Certificates page lists all of them.

   ![Issuing a certificate](User_Guide/12-coordinator-certificate.png)
6. **Escalations:** reports, attendance weeks, and evaluations still outstanding 3 days after their deadline.
7. **Exports:** the grade sheet in Excel or PDF, the term summary, and a student's training record, in your language.

   ![Exports](User_Guide/13-coordinator-exports.png)
8. **Data retention:**
   - On the cycle page, set how many months personal data is kept after a cycle closes.
   - After that period, "Anonymize personal data" removes the names, contact details, CVs, and report texts of the cycle's students. The statistics stay. The counts are shown before you confirm.
9. **Audit log:** who did what and when, for your college.

## 6. Platform Admin

1. **Verification requests:** approve or reject coordinators and companies, with a reason for a rejection.
2. **Universities and companies:**
   - Add universities and colleges, and give each university its logo and a cover picture, such as a photo of the campus.
   - Suspend a company.
   - Transfer a college's coordinator role or a company's admin right to another person, with a reason.
3. **Skills, majors, settings:** the skill dictionary, the majors, and the system settings (limits, deadlines, thresholds).
4. **Audit log:** entries about accounts and organizations. The Platform Admin never sees CVs, reports, evaluations, or grades.

![Platform Admin home](User_Guide/14-platform-admin-home.png)

## 7. Checking a Certificate (anyone, no account)

Scan the QR code on the certificate, or open `/verify` and type the code (with or without the dashes). The page shows Valid, Revoked, or Not found, with the student, university, college, cycle, company, and training dates. It never shows the grade.

![Certificate check on a phone](User_Guide/15-phone-certificate-check.png)

## 8. Questions

| **Question** | **Answer** |
|:---|:---|
| I forgot my password | "Forgot your password?" on the sign-in page sends a link valid for 60 minutes |
| My account is locked | After 5 wrong passwords the account is locked for 15 minutes |
| The deadline passed while I was offline | The time the report reaches the server counts; a report sent after the deadline is marked Late, and your supervisor decides |
| Why is a vacancy not shown to me? | It may not be open to your university or major, or your GPA or training type may not match; the vacancy page says why |
| Does the AI decide anything? | No. Fit scores, skill suggestions, and similarity flags are advisory; a person decides |
| Who sees my evaluation of the company? | Your answers, with your name and comment: the coordinator of your college only. Later students see only the anonymous averages, once at least 3 trainees have answered; the company sees nothing |
| Who approves my new account? | A student: the coordinator of the student's college. A coordinator or a company: the Platform Admin. The registration form and "My verification" say who |
| Why can I no longer apply? | A company has accepted you, or you are already placed or have finished: you hold one acceptance at a time. Your home page and the vacancies page say why |
