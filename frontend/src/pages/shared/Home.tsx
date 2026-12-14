/** Role home page: the dashboard of pending actions with live counts and links (FR-DSH-01; wireframes
 *  `ST_Dashboard`, `CS_Dashboard`, `AS_Dashboard`, `CO_Dashboard`, `PA_Dashboard`), the platform figures for the
 *  Platform Admin (FR-DSH-05), then the role's menu as shortcuts. Refreshed by CR-15 with a greeting banner,
 *  pictures, and icons. CR-18: a student's home follows the stage of the training journey, and a student who
 *  finished sees the certificate first. */
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { api, unwrap } from "../../api/client";
import { Icon, type IconName } from "../../components/icons";
import { menuFor, menuIcon } from "../../components/Layout";
import { Avatar, OrgLogo } from "../../components/media";
import { ErrorBox, IconTile, Skeleton, StatCard } from "../../components/ui";
import { useMe } from "../../lib/auth";
import { nameOf } from "../../lib/format";
import { STAGE_ACTION, STAGE_ITEMS, StudentJourney } from "../student/Journey";

const ITEM_ICONS: Record<string, IconName> = {
  applicants_to_review: "users", applications_accepted: "checkCircle", applications_submitted: "send",
  attendance_to_record: "calendar", escalations: "alert", evaluations_due: "star", grade_final: "award",
  grades_returned: "history", grades_to_approve: "clipboardCheck", grades_to_submit: "chart",
  placements_to_confirm: "clipboardCheck", reports_due: "clipboardList", reports_to_review: "fileText",
  revisions_requested: "pencil", similarity_flags: "copy", students_to_verify: "badgeCheck",
  verifications_pending: "badgeCheck", feedback_due: "star", leniency_alerts: "trendingUp",
};
const URGENT = new Set(["escalations", "similarity_flags", "leniency_alerts", "revisions_requested"]);

const ROLE_ACTION: Record<string, { to: string; label: string; icon: IconName }> = {
  student: { to: "/student/vacancies", label: "menu.vacancies", icon: "briefcase" },
  company_supervisor: { to: "/company/vacancies/new", label: "company.new_vacancy", icon: "plus" },
  academic_supervisor: { to: "/academic/students", label: "menu.my_students", icon: "users" },
  coordinator: { to: "/coordinator/placements", label: "menu.placements", icon: "clipboardCheck" },
  platform_admin: { to: "/platform/verifications", label: "menu.verifications", icon: "badgeCheck" },
};

function PlatformFigures() {
  const { t } = useTranslation();
  const stats = useQuery({ queryKey: ["platform-stats"], queryFn: () => unwrap(api.GET("/api/v1/platform/stats")) });
  if (stats.isLoading) return <Skeleton className="mb-8 h-40 w-full rounded-card" />;
  if (!stats.data) return <ErrorBox error={stats.error} />;
  const s = stats.data;
  const figures: [string, number | string, IconName][] = [
    [t("platform.universities"), s.universities, "landmark"], [t("platform.colleges"), s.colleges, "cap"],
    [t("platform.colleges_with"), s.colleges_with_coordinator, "userCheck"],
    [t("platform.colleges_without"), s.colleges_without_coordinator, "alert"],
    [t("platform.companies"), s.verified_companies, "building"], [t("platform.vacancies"), s.published_vacancies, "briefcase"],
    [t("platform.pending"), s.pending_verifications, "badgeCheck"],
    [t("platform.oldest"), s.oldest_pending_days === null || s.oldest_pending_days === undefined ? "—" : t("platform.days", { n: s.oldest_pending_days }), "clock"],
  ];
  return (
    <section className="mb-10">
      <h2 className="mb-4 text-lg font-bold text-ink">{t("platform.figures")}</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {figures.map(([k, v, icon]) => <StatCard key={k} label={k} value={v} icon={icon} />)}
      </div>
      <div className="mt-4 rounded-card border border-line bg-white p-5 shadow-card">
        <p className="mb-3 text-sm font-semibold text-ink">{t("platform.users")}</p>
        <div className="flex flex-wrap gap-2">
          {Object.entries(s.users_by_role).map(([role, n]) => (
            <span key={role} className="inline-flex items-center gap-2 rounded-full bg-ground px-3 py-1.5 text-sm text-ink">
              {t(`role.${role}`)} <b className="tabular-nums" dir="ltr">{n}</b>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { t, i18n } = useTranslation();
  const me = useMe();
  const verified = !["pending", "rejected"].includes(me.verification_status);
  const dashboard = useQuery({ queryKey: ["dashboard"], queryFn: () => unwrap(api.GET("/api/v1/dashboard")),
    refetchOnWindowFocus: true });
  const journey = dashboard.data?.journey ?? null;
  const stage = journey?.stage ?? me.student_stage ?? null;
  const items = menuFor(me.role, me.is_company_admin, verified, me.student_stage).filter((m) => m.key !== "home");
  // the profile is not in a student's menu (the photo in the top bar opens it), so it is a shortcut before training
  if (me.role === "student" && ["pending", "rejected", "not_enrolled", "searching"].includes(stage ?? "")) {
    items.unshift({ to: "/student/profile", key: "profile" });
  }
  const org = me.organization;
  const orgName = org.company ?? (i18n.language === "en" ? org.college_en : org.college_ar) ?? t("portal.platform_admin");
  const name = nameOf(me, i18n.language);
  const action = me.role === "student" && stage ? STAGE_ACTION[stage as keyof typeof STAGE_ACTION] : ROLE_ACTION[me.role];
  const shown = me.role === "student" && stage ? STAGE_ITEMS[stage as keyof typeof STAGE_ITEMS] : null;
  const cards = (dashboard.data?.items ?? []).filter((i) => i.type !== "verification" && (!shown || shown.includes(i.type))
    && !(i.type === "feedback_due" && i.count === 0 && me.role === "student"));
  const waiting = cards.reduce((n, i) => n + i.count, 0);
  const feedbackDue = dashboard.data?.items.find((i) => i.type === "feedback_due")?.count ?? 0;
  return (
    <>
      <section className="relative mb-8 overflow-hidden rounded-card bg-primary-800 p-6 text-white shadow-glow sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -end-20 -top-24 h-72 w-72 rounded-full bg-primary-500 opacity-40 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 end-1/3 h-64 w-64 rounded-full bg-accent opacity-30 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <Avatar name={name} src={me.photo_url} size="xl" ring />
            <div className="min-w-0">
              <p className="text-sm text-white/75">{t(`portal.${me.role}`)}</p>
              <h1 className="mt-0.5 text-2xl font-bold leading-tight sm:text-3xl">{t("home.welcome", { name })}</h1>
              <p className="mt-2 flex items-center gap-2 text-sm text-white/80">
                <OrgLogo name={orgName} src={org.logo_url} size="xs" icon={org.company ? "building" : "landmark"} className="!border-white/20" />
                <span className="truncate">{orgName}</span>
              </p>
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            {dashboard.data && (
              <p className="text-sm text-white/80">
                {waiting > 0 ? t("home.waiting", { n: waiting, count: waiting }) : t("home.all_clear")}
              </p>
            )}
            {action && (verified || me.role === "student") && (
              <Link to={action.to} className="inline-flex min-h-11 items-center gap-2 rounded-ctl bg-white px-5 text-sm font-semibold text-primary-800 no-underline shadow-sm transition-colors hover:bg-primary-50">
                <Icon name={action.icon} className="h-[1.125rem] w-[1.125rem]" />{t(action.label)}
              </Link>
            )}
          </div>
        </div>
      </section>

      {me.role === "student" && journey && <StudentJourney journey={journey} feedbackDue={feedbackDue} />}

      {(me.role !== "student" || cards.length > 0 || dashboard.isLoading || dashboard.error) && (
      <section className="mb-10">
        <h2 className="mb-4 text-lg font-bold text-ink">{t("dashboard.pending")}</h2>
        <ErrorBox error={dashboard.error} />
        {dashboard.isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 w-full rounded-card" />)}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((i) => (
            <StatCard key={i.type} to={i.link} label={t(`dashboard.${i.type}`)} value={i.count}
              icon={ITEM_ICONS[i.type] ?? "bell"} highlight={i.count > 0}
              tone={i.count === 0 ? "neutral" : URGENT.has(i.type) ? "warning" : "primary"}
              hint={i.oldest_days !== null && i.oldest_days !== undefined
                ? `${t("platform.oldest")}: ${t("platform.days", { n: i.oldest_days })}` : undefined} />
          ))}
        </div>
      </section>
      )}

      {me.role === "platform_admin" && <PlatformFigures />}

      <section>
        <h2 className="mb-4 text-lg font-bold text-ink">{t("home.shortcuts")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((m) => (
            <Link key={m.to} to={m.to} className="group flex items-start gap-4 rounded-card border border-line bg-white p-5 no-underline shadow-card transition duration-150 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lift">
              <IconTile name={menuIcon(m.key)} className="h-11 w-11 transition-colors group-hover:bg-primary group-hover:text-white" />
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold text-ink group-hover:text-primary">{t(`menu.${m.key}`)}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">{t(`menu_hint.${m.key}`)}</p>
              </div>
              <Icon name="chevronRight" className="mt-1 h-5 w-5 text-ink-muted transition group-hover:text-primary rtl:rotate-180" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
