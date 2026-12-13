/** The student's training journey on the home page (CR-18): the steps, where the student is, who acts next, and the
 *  one thing to do now. A student who finished sees the certificate first. */
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { openFile, type S } from "../../api/client";
import { Icon, type IconName } from "../../components/icons";
import { OrgLogo } from "../../components/media";
import { Button, ErrorBox, StatusChip } from "../../components/ui";
import { formatDate, formatDateTime, nameOf } from "../../lib/format";

export type Journey = S<"Journey">;
type Stage = Journey["stage"];

/** The five steps shown to every student; each stage marks how far the student got. */
const STEPS: { key: string; icon: IconName }[] = [
  { key: "verified", icon: "badgeCheck" }, { key: "applying", icon: "send" }, { key: "accepted", icon: "checkCircle" },
  { key: "training", icon: "briefcase" }, { key: "completed", icon: "award" },
];
const REACHED: Record<Stage, number> = {
  pending: 0, rejected: 0, not_enrolled: 1, searching: 1, accepted: 3, in_training: 3, completed: 5,
};

/** The main button of the greeting banner for each stage. */
export const STAGE_ACTION: Record<Stage, { to: string; label: string; icon: IconName }> = {
  pending: { to: "/verification", label: "journey.action.verification", icon: "badgeCheck" },
  rejected: { to: "/verification", label: "journey.action.resubmit", icon: "badgeCheck" },
  not_enrolled: { to: "/student/vacancies", label: "journey.action.browse", icon: "briefcase" },
  searching: { to: "/student/vacancies", label: "journey.action.find", icon: "sparkles" },
  accepted: { to: "/student/applications", label: "journey.action.applications", icon: "send" },
  in_training: { to: "/student/reports", label: "journey.action.training", icon: "clipboardList" },
  completed: { to: "/student/reports?tab=grade", label: "journey.action.certificate", icon: "award" },
};

/** The dashboard counts that matter at each stage (the others are hidden, not zero). */
export const STAGE_ITEMS: Record<Stage, string[]> = {
  pending: [], rejected: [], not_enrolled: [], searching: ["applications_submitted"],
  accepted: ["applications_accepted"], in_training: ["reports_due", "revisions_requested", "feedback_due"],
  completed: ["grade_final", "feedback_due"],
};

function Steps({ stage }: { stage: Stage }) {
  const { t } = useTranslation();
  const reached = REACHED[stage];
  return (
    <ol className="grid grid-cols-5 gap-1" aria-label={t("journey.steps")}>
      {STEPS.map((s, i) => {
        const done = i < reached;
        const current = i === reached && stage !== "completed";
        return (
          <li key={s.key} aria-current={current ? "step" : undefined} className="flex flex-col items-center gap-1.5 text-center">
            <span className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 ${done ? "border-accent bg-accent text-white" : current ? "border-primary bg-primary-50 text-primary" : "border-line bg-white text-ink-muted"}`}>
              <Icon name={done ? "check" : s.icon} className="h-5 w-5" />
            </span>
            <span className={`text-xs leading-tight ${current ? "font-bold text-primary" : done ? "font-semibold text-ink" : "text-ink-muted"}`}>
              {t(`journey.step.${s.key}`)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Certificate({ journey }: { journey: Journey }) {
  const { t } = useTranslation();
  const [fileError, setFileError] = useState<unknown>(null);
  const c = journey.certificate;
  const p = journey.placement;
  if (!p) return null;
  return (
    <div className="rounded-card border border-accent/30 bg-accent-soft/40 p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-white shadow-card">
            <Icon name="award" className="h-7 w-7" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-accent-strong">{t("journey.completed.title")}</p>
            <h3 className="mt-0.5 text-lg font-bold text-ink">{p.vacancy_title} · {p.company_name}</h3>
            <p className="mt-1 text-sm text-ink-muted">
              {p.cycle_name} · <span dir="ltr">{formatDate(p.training_start)} – {formatDate(p.training_end)}</span>
            </p>
            {p.grade_total !== null && p.grade_total !== undefined && (
              <p className="mt-2 text-sm text-ink">{t("journey.completed.grade")} <b dir="ltr">{Number(p.grade_total).toFixed(2)}</b></p>
            )}
          </div>
        </div>
        {c && <StatusChip status={c.status} />}
      </div>
      {c ? (
        <div className="mt-4 flex flex-col gap-3">
          <p className="text-sm text-ink">
            {t("certificate.code")}: <span dir="ltr" className="font-mono">{c.code}</span>
            <span className="text-ink-muted"> · {t("certificate.issued")} <span dir="ltr">{formatDateTime(c.issued_at)}</span></span>
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => openFile(c.file_id).catch(setFileError)}>
              <Icon name="download" className="h-4 w-4" />{t("certificate.open_pdf")}
            </Button>
            <a href={`/verify/${c.code}`} target="_blank" rel="noopener"
              className="inline-flex min-h-11 items-center gap-2 rounded-ctl border border-line bg-white px-4 text-sm font-semibold no-underline hover:bg-ground">
              <Icon name="qr" className="h-4 w-4" />{t("certificate.page")}
            </a>
          </div>
          <p className="text-xs text-ink-muted">{t("journey.completed.share")}</p>
          <ErrorBox error={fileError} />
        </div>
      ) : (
        <p className="mt-4 text-sm text-ink">{t(p.grade_status === "final" ? "journey.completed.no_certificate" : "journey.completed.grade_pending")}</p>
      )}
    </div>
  );
}

export function StudentJourney({ journey, feedbackDue }: { journey: Journey; feedbackDue: number }) {
  const { t, i18n } = useTranslation();
  const en = i18n.language === "en";
  const college = en ? journey.college_en : journey.college_ar;
  const university = en ? journey.university_en : journey.university_ar;
  const coordinator = journey.coordinator ? nameOf(journey.coordinator, i18n.language) : null;
  const who = coordinator
    ? t("journey.who.coordinator", { name: coordinator, college, university })
    : t("journey.who.no_coordinator", { college, university });
  const stage = journey.stage;
  const p = journey.placement;
  const a = journey.accepted;
  return (
    <section className="mb-8 rounded-card border border-line bg-white p-5 shadow-card sm:p-6" aria-labelledby="journey-title">
      <h2 id="journey-title" className="mb-5 text-lg font-bold text-ink">{t("journey.title")}</h2>
      <Steps stage={stage} />
      <div className="mt-6 flex flex-col gap-4 border-t border-line pt-5">
        {stage === "completed" && <Certificate journey={journey} />}
        <div className="flex items-start gap-3">
          <Icon name="info" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div className="min-w-0 text-sm leading-relaxed text-ink">
            <p className="font-semibold">{t(stage === "in_training" && p?.training_over ? "journey.now.finishing" : `journey.now.${stage}`)}</p>
            {(stage === "pending" || stage === "rejected" || stage === "not_enrolled") && <p className="mt-1">{who}</p>}
            {stage === "pending" && journey.no_open_cycle && coordinator && <p className="mt-1 text-ink-muted">{t("journey.pending_no_cycle")}</p>}
            {stage === "searching" && journey.cycle && <p className="mt-1">{t("journey.searching", { cycle: journey.cycle.name })}</p>}
            {stage === "accepted" && a && (
              <div className="mt-3 flex items-center gap-3 rounded-ctl bg-ground p-3">
                <OrgLogo name={a.company_name} src={a.company_logo_url} size="sm" />
                <div className="min-w-0">
                  <p className="font-semibold">{a.vacancy_title} · {a.company_name}</p>
                  <p className="text-ink-muted">{coordinator ? t("journey.accepted_next", { name: coordinator }) : t("journey.accepted_next_any")}</p>
                </div>
              </div>
            )}
            {stage === "in_training" && p && (
              <div className="mt-3 flex items-center gap-3 rounded-ctl bg-ground p-3">
                <OrgLogo name={p.company_name} src={p.company_logo_url} size="sm" />
                <div className="min-w-0">
                  <p className="font-semibold">{p.vacancy_title} · {p.company_name}</p>
                  <p className="text-ink-muted">
                    {p.company_supervisor && <>{t("journey.company_supervisor")}: {nameOf(p.company_supervisor, i18n.language)}</>}
                    {p.academic_supervisor && <> · {t("journey.academic_supervisor")}: {nameOf(p.academic_supervisor, i18n.language)}</>}
                  </p>
                  <p className="text-ink-muted">{p.cycle_name} · <span dir="ltr">{formatDate(p.training_start)} – {formatDate(p.training_end)}</span></p>
                </div>
              </div>
            )}
            {stage === "completed" && feedbackDue > 0 && (
              <p className="mt-2">
                {t("journey.feedback_due")}{" "}
                <Link to="/student/feedback" className="font-semibold">{t("journey.action.feedback")}</Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
