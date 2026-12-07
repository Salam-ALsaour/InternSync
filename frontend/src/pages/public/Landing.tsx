/** The landing page for visitors (CR-15): what InternSync does, the latest open opportunities with their companies'
 *  logos, how it works, what each side gets, the companies and universities on the platform, and the certificate
 *  check. The figures and lists come from the public showcase (no sign-in, no personal data). */
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import type { S } from "../../api/client";
import { Icon, type IconName } from "../../components/icons";
import { useShowcase } from "../../components/Layout";
import { Avatar, Cover, OrgLogo } from "../../components/media";
import { Skeleton } from "../../components/ui";
import { formatDate } from "../../lib/format";

type Vacancy = S<"ShowcaseVacancy">;

function Section({ id, eyebrow, title, subtitle, children, className = "" }: { id?: string; eyebrow?: ReactNode;
  title: ReactNode; subtitle?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-20 py-16 sm:py-20 ${className}`}>
      <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-10">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          {eyebrow && <p className="mb-3 text-sm font-bold uppercase tracking-wider text-accent-strong">{eyebrow}</p>}
          <h2 className="text-3xl font-bold leading-tight text-ink sm:text-4xl">{title}</h2>
          {subtitle && <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">{subtitle}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

function Figure({ value, label, icon }: { value: number | undefined; label: string; icon: IconName }) {
  return (
    <div className="flex items-center gap-3">
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white text-primary shadow-card ring-1 ring-line">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <div>
        <p className="text-2xl font-bold leading-none text-ink tabular-nums" dir="ltr">{value ?? "–"}</p>
        <p className="mt-1 text-xs font-medium text-ink-muted">{label}</p>
      </div>
    </div>
  );
}

function VacancyCard({ v }: { v: Vacancy }) {
  const { t } = useTranslation();
  return (
    <article className="group flex h-full flex-col rounded-card border border-line bg-white p-5 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-lift">
      <div className="flex items-start gap-3">
        <OrgLogo name={v.company_name} src={v.company_logo_url} size="lg" />
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-bold leading-snug text-ink">{v.title}</h3>
          <p className="mt-0.5 truncate text-sm text-ink-muted">{v.company_name}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {v.company_industry && (
          <span className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary">{t(`industry.${v.company_industry}`)}</span>
        )}
        <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-strong">{t(`training.${v.training_type}`)}</span>
      </div>
      <ul className="mt-4 flex flex-col gap-2 text-sm text-ink-muted">
        <li className="flex items-center gap-2"><Icon name="mapPin" className="h-4 w-4" />{v.city}</li>
        <li className="flex items-center gap-2"><Icon name="users" className="h-4 w-4" />{t("landing.seats", { n: v.seats })}</li>
        <li className="flex items-center gap-2"><Icon name="calendar" className="h-4 w-4" />
          {t("landing.apply_by")} <span dir="ltr">{formatDate(v.application_deadline)}</span></li>
      </ul>
      <Link to="/login" className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-ctl border border-line text-sm font-semibold text-primary no-underline transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-white">
        {t("landing.sign_in_to_apply")}<Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" />
      </Link>
    </article>
  );
}

/** The hero's picture: real open vacancies as a feed, with a match score and a placement drawn over it. */
function HeroCollage({ vacancies }: { vacancies: Vacancy[] }) {
  const { t } = useTranslation();
  const feed = vacancies.slice(0, 3);
  return (
    <div className="relative mx-auto w-full min-w-0 max-w-lg lg:max-w-none">
      <div aria-hidden="true" className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-primary-100 via-white to-accent-soft" />
      <div className="rounded-[1.75rem] border border-line bg-white/95 p-4 shadow-glow sm:p-5 sm:pb-12">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-bold text-ink">{t("landing.feed_title")}</p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F3E7] px-2.5 py-1 text-xs font-semibold text-[#1E6B34]">
            <span className="h-1.5 w-1.5 rounded-full bg-current" />{t("landing.feed_live")}
          </span>
        </div>
        <div className="flex flex-col gap-3">
          {feed.length === 0 && [0, 1, 2].map((i) => <Skeleton key={i} className="h-[4.5rem] w-full rounded-card" />)}
          {feed.map((v, i) => (
            <div key={v.id} className="flex items-center gap-3 rounded-card border border-line p-3">
              <OrgLogo name={v.company_name} src={v.company_logo_url} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-ink">{v.title}</p>
                <p className="truncate text-xs text-ink-muted">{v.company_name} · {v.city}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${i === 0 ? "bg-[#E3F3E7] text-[#1E6B34]" : "bg-primary-50 text-primary"}`} dir="ltr">
                {[94, 87, 81][i]}%
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute -bottom-6 -start-2 hidden animate-float items-center gap-3 rounded-card border border-line bg-white p-3 pe-4 shadow-lift sm:flex">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white"><Icon name="checkCircle" className="h-5 w-5" /></span>
        <div>
          <p className="text-sm font-bold text-ink">{t("landing.badge_accepted")}</p>
          <p className="text-xs text-ink-muted">{t("landing.badge_accepted_sub")}</p>
        </div>
      </div>
      <div className="absolute -end-3 -top-5 hidden items-center gap-2 rounded-full border border-line bg-white px-3 py-2 shadow-lift sm:flex">
        <Icon name="sparkles" className="h-4 w-4 text-[#9A4410]" />
        <span className="text-xs font-bold text-ink">{t("landing.badge_match")}</span>
      </div>
    </div>
  );
}

const STEPS: [IconName, string][] = [["idCard", "profile"], ["sparkles", "match"], ["send", "apply"], ["award", "train"]];

const AUDIENCES: { key: string; icon: IconName; points: string[]; to: string }[] = [
  { key: "students", icon: "cap", points: ["p1", "p2", "p3", "p4"], to: "/register" },
  { key: "companies", icon: "building", points: ["p1", "p2", "p3", "p4"], to: "/register" },
  { key: "universities", icon: "landmark", points: ["p1", "p2", "p3", "p4"], to: "/register" },
];

const FEATURES: [IconName, string][] = [
  ["sparkles", "matching"], ["clipboardList", "reports"], ["copy", "similarity"], ["qr", "certificates"],
  ["wifiOff", "offline"], ["globe", "bilingual"],
];

const PEOPLE = ["لمى الحربي", "Abdullah Al-Shehri", "Noura Al-Qahtani", "Faisal Al-Otaibi"];

export default function Landing() {
  const { t, i18n } = useTranslation();
  const showcase = useShowcase();
  const data = showcase.data;
  const vacancies = data?.vacancies ?? [];
  const companies = data?.companies ?? [];
  const universities = data?.universities ?? [];
  const ar = i18n.language === "ar";
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line/70 bg-gradient-to-b from-primary-50/70 via-white to-white">
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.5]">
          <defs>
            <pattern id="hero-dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#BFD0EB" /></pattern>
            <linearGradient id="hero-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" /></linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-dots)" />
          <rect width="100%" height="100%" fill="url(#hero-fade)" />
        </svg>
        <div className="relative mx-auto grid max-w-page grid-cols-1 items-center gap-14 px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:pb-28 lg:pt-20">
          <div className="min-w-0 animate-rise">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary-200 bg-white px-3 py-1.5 text-xs font-bold text-primary shadow-sm sm:text-sm">
              <Icon name="sparkles" className="h-4 w-4 text-accent" />{t("landing.eyebrow")}
            </p>
            <h1 className="text-4xl font-bold leading-[1.15] tracking-tight text-ink sm:text-5xl xl:text-6xl">
              {t("landing.title_1")}{" "}
              <span className="bg-gradient-to-l from-accent to-primary-500 bg-clip-text text-transparent">{t("landing.title_2")}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">{t("landing.subtitle")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="inline-flex min-h-12 items-center gap-2 rounded-ctl bg-primary px-6 text-base font-semibold text-white no-underline shadow-glow transition-colors hover:bg-primary-active">
                {t("landing.cta_join")}<Icon name="arrowRight" className="h-5 w-5 rtl:rotate-180" />
              </Link>
              <a href="#opportunities" className="inline-flex min-h-12 items-center gap-2 rounded-ctl border border-line bg-white px-6 text-base font-semibold text-primary no-underline shadow-sm transition-colors hover:border-primary-300 hover:bg-primary-50">
                <Icon name="search" className="h-5 w-5" />{t("landing.cta_browse")}
              </a>
            </div>
            <div className="mt-10 flex items-center gap-4">
              <div className="flex -space-x-3 rtl:space-x-reverse">
                {PEOPLE.map((p) => <Avatar key={p} name={p} size="sm" ring />)}
              </div>
              <p className="text-sm text-ink-muted">
                {data?.totals.students ? t("landing.trusted", { n: data.totals.students }) : t("landing.trusted_generic")}
              </p>
            </div>
            <div className="mt-10 grid max-w-xl grid-cols-2 gap-6 sm:grid-cols-4">
              <Figure value={data?.totals.open_vacancies} label={t("landing.stat_vacancies")} icon="briefcase" />
              <Figure value={data?.totals.companies} label={t("landing.stat_companies")} icon="building" />
              <Figure value={data?.totals.universities} label={t("landing.stat_universities")} icon="landmark" />
              <Figure value={data?.totals.students} label={t("landing.stat_students")} icon="cap" />
            </div>
          </div>
          <HeroCollage vacancies={vacancies} />
        </div>
      </section>

      {/* Logos */}
      {companies.length > 0 && (
        <section className="border-b border-line/70 bg-white py-10">
          <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-10">
            <p className="mb-6 text-center text-sm font-semibold text-ink-muted">{t("landing.logos_title")}</p>
            <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
              {companies.map((c) => (
                <li key={c.id} className="flex items-center gap-2.5 opacity-90 transition-opacity hover:opacity-100">
                  <OrgLogo name={c.name} src={c.logo_url} size="sm" />
                  <span className="text-sm font-semibold text-ink">{c.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Opportunities */}
      <Section id="opportunities" eyebrow={t("landing.opps_eyebrow")} title={t("landing.opps_title")} subtitle={t("landing.opps_subtitle")}
        className="bg-ground">
        {showcase.isLoading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-64 w-full rounded-card" />)}
          </div>
        )}
        {!showcase.isLoading && vacancies.length === 0 && (
          <p className="text-center text-ink-muted">{t("landing.opps_none")}</p>
        )}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {vacancies.map((v) => <VacancyCard key={v.id} v={v} />)}
        </div>
        <div className="mt-10 text-center">
          <Link to="/register" className="inline-flex min-h-12 items-center gap-2 rounded-ctl bg-primary px-6 font-semibold text-white no-underline shadow-sm hover:bg-primary-active">
            {t("landing.opps_all")}<Icon name="arrowRight" className="h-5 w-5 rtl:rotate-180" />
          </Link>
        </div>
      </Section>

      {/* How it works */}
      <Section id="how" eyebrow={t("landing.how_eyebrow")} title={t("landing.how_title")} subtitle={t("landing.how_subtitle")}>
        <ol className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map(([icon, key], i) => (
            <li key={key} className="relative rounded-card border border-line bg-white p-6 shadow-card">
              <span className="absolute end-5 top-5 text-5xl font-bold leading-none text-primary-100" dir="ltr">{i + 1}</span>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
                <Icon name={icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-ink">{t(`landing.step_${key}`)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t(`landing.step_${key}_text`)}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Audiences */}
      <Section eyebrow={t("landing.for_eyebrow")} title={t("landing.for_title")} className="bg-ground">
        <div className="grid gap-6 lg:grid-cols-3">
          {AUDIENCES.map((a, i) => (
            <div key={a.key} className={`flex flex-col rounded-card p-7 shadow-card ${i === 1 ? "bg-primary-900 text-white" : "border border-line bg-white"}`}>
              <span className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl ${i === 1 ? "bg-white/10 text-[#7FD6CB]" : "bg-primary-50 text-primary"}`}>
                <Icon name={a.icon} className="h-7 w-7" />
              </span>
              <h3 className="mt-5 text-xl font-bold">{t(`landing.for_${a.key}`)}</h3>
              <p className={`mt-2 text-sm leading-relaxed ${i === 1 ? "text-white/80" : "text-ink-muted"}`}>{t(`landing.for_${a.key}_text`)}</p>
              <ul className="mt-5 flex flex-1 flex-col gap-3">
                {a.points.map((p) => (
                  <li key={p} className="flex items-start gap-2.5 text-sm">
                    <Icon name="check" className={`mt-0.5 h-4 w-4 ${i === 1 ? "text-[#7FD6CB]" : "text-accent"}`} strokeWidth={2.4} />
                    <span>{t(`landing.for_${a.key}_${p}`)}</span>
                  </li>
                ))}
              </ul>
              <Link to={a.to} className={`mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-ctl px-5 text-sm font-semibold no-underline transition-colors ${i === 1 ? "bg-white text-primary-900 hover:bg-primary-50" : "border border-line text-primary hover:bg-primary-50"}`}>
                {t(`landing.for_${a.key}_cta`)}<Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          ))}
        </div>
      </Section>

      {/* Companies */}
      {companies.length > 0 && (
        <Section id="companies" eyebrow={t("landing.companies_eyebrow")} title={t("landing.companies_title")} subtitle={t("landing.companies_subtitle")}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {companies.map((c) => (
              <article key={c.id} className="overflow-hidden rounded-card border border-line bg-white shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-lift">
                <Cover src={c.cover_url} name={c.name} className="h-28" />
                <div className="relative px-5 pb-5">
                  <OrgLogo name={c.name} src={c.logo_url} size="lg" className="-mt-7 shadow-card ring-4 ring-white" />
                  <h3 className="mt-3 text-base font-bold text-ink">{c.name}</h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-muted">
                    <Icon name="mapPin" className="h-4 w-4" />{c.city}
                    {c.industry && <><span aria-hidden="true">·</span>{t(`industry.${c.industry}`)}</>}
                  </p>
                  <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-strong">
                    <Icon name="briefcase" className="h-3.5 w-3.5" />{t("landing.open_n", { n: c.open_vacancies })}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}

      {/* Features */}
      <section className="relative overflow-hidden bg-primary-900 py-16 text-white sm:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute -end-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-[#2E4D84] opacity-50 blur-3xl" />
        <div className="relative mx-auto max-w-page px-4 sm:px-6 lg:px-10">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-wider text-[#7FD6CB]">{t("landing.features_eyebrow")}</p>
            <h2 className="text-3xl font-bold leading-tight sm:text-4xl">{t("landing.features_title")}</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([icon, key]) => (
              <div key={key} className="rounded-card border border-white/10 bg-white/[0.04] p-6 transition-colors hover:bg-white/[0.08]">
                <Icon name={icon} className="h-7 w-7 text-[#7FD6CB]" />
                <h3 className="mt-4 text-lg font-bold">{t(`landing.feature_${key}`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{t(`landing.feature_${key}_text`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Universities */}
      {universities.length > 0 && (
        <Section id="universities" eyebrow={t("landing.unis_eyebrow")} title={t("landing.unis_title")} subtitle={t("landing.unis_subtitle")}>
          <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
            {universities.map((u) => {
              const name = ar ? u.name_ar : u.name_en;
              return (
                <article key={u.id} className="overflow-hidden rounded-card border border-line bg-white shadow-card">
                  <Cover src={u.cover_url} name={name} className="h-44 sm:h-52">
                    <div className="absolute inset-0 bg-gradient-to-t from-primary-900/85 via-primary-900/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end gap-4 p-5">
                      <OrgLogo name={name} src={u.logo_url} size="xl" icon="landmark" className="shadow-lift ring-4 ring-white/90" />
                      <h3 className="pb-1 text-lg font-bold leading-snug text-white">{name}</h3>
                    </div>
                  </Cover>
                </article>
              );
            })}
          </div>
        </Section>
      )}

      {/* Certificate check and final call */}
      <section className="bg-ground py-16 sm:py-20">
        <div className="mx-auto grid max-w-page gap-6 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:px-10">
          <div className="flex flex-col justify-between rounded-card border border-line bg-white p-7 shadow-card">
            <div>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent-strong"><Icon name="qr" className="h-6 w-6" /></span>
              <h2 className="mt-5 text-2xl font-bold text-ink">{t("landing.verify_title")}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t("landing.verify_text")}</p>
            </div>
            <Link to="/verify" className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-ctl border border-line px-5 text-sm font-semibold text-primary no-underline hover:bg-primary-50">
              <Icon name="shieldCheck" className="h-4 w-4" />{t("landing.verify_cta")}
            </Link>
          </div>
          <div className="relative overflow-hidden rounded-card bg-gradient-to-br from-primary-700 to-primary-900 p-8 text-white shadow-glow sm:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -end-16 h-72 w-72 rounded-full bg-[#0E7C70] opacity-50 blur-3xl" />
            <div className="relative">
              <h2 className="max-w-lg text-3xl font-bold leading-tight">{t("landing.final_title")}</h2>
              <p className="mt-3 max-w-lg text-white/80">{t("landing.final_text")}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/register" className="inline-flex min-h-12 items-center gap-2 rounded-ctl bg-white px-6 font-semibold text-primary-900 no-underline hover:bg-primary-50">
                  {t("landing.cta_join")}<Icon name="arrowRight" className="h-5 w-5 rtl:rotate-180" />
                </Link>
                <Link to="/login" className="inline-flex min-h-12 items-center gap-2 rounded-ctl border border-white/30 px-6 font-semibold text-white no-underline hover:bg-white/10">
                  {t("site.sign_in")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
