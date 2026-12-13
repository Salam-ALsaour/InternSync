/** Browse, filter, and apply (wireframe `ST_Vacancies`, browse tab; FR-VAC-03, FR-VAC-04), with the company's logo
 *  and description on every vacancy (CR-15). The Recommended tab ranks them by fit. CR-18: each opportunity shows
 *  what former trainees thought of the company, and applying closes once a company accepts the student. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { api, type S, unwrap } from "../../api/client";
import { Icon } from "../../components/icons";
import { OrgLogo, OrgName } from "../../components/media";
import { Button, Card, Chip, DefList, Empty, ErrorBox, Input, Loading, Notice, PageHeader, Select, Tabs } from "../../components/ui";
import { useAuth } from "../../lib/auth";
import { formatDate, formatDateTime, nameOf } from "../../lib/format";
import { useMajors } from "../public/Register";
import { RatingDetails, RatingLine } from "./Rating";
import Recommended from "./Recommended";

/** Applying is open only while the student looks for training (CR-18). */
const canApply = (stage?: string | null) => !stage || stage === "searching";
const COMMITTED = ["accepted", "in_training", "completed"];

type Vacancy = S<"VacancyOut">;

export function VacancyDetails({ v }: { v: Vacancy }) {
  const { t, i18n } = useTranslation();
  const chips = (xs: { id?: string | null; name_en: string; name_ar: string }[], tone: "info" | "neutral") =>
    xs.length === 0 ? <span className="text-sm text-ink-muted">—</span>
      : <div className="flex flex-wrap gap-1.5">{xs.map((x) => <Chip key={x.id ?? x.name_en} tone={tone}>{nameOf(x, i18n.language)}</Chip>)}</div>;
  const names = (xs: { name_en: string; name_ar: string }[]) => xs.map((x) => nameOf(x, i18n.language)).join(i18n.language === "ar" ? "، " : ", ") || "—";
  return (
    <div className="mt-5 grid gap-5 border-t border-line pt-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4 text-sm">
        <div>
          <h4 className="mb-1.5 font-bold text-ink">{t("vacancy.description")}</h4>
          <p className="whitespace-pre-wrap leading-relaxed text-ink">{v.description}</p>
        </div>
        <div>
          <h4 className="mb-1.5 font-bold text-ink">{t("vacancy.required_skills")}</h4>
          {chips(v.required_skills, "info")}
        </div>
        <div>
          <h4 className="mb-1.5 font-bold text-ink">{t("vacancy.preferred_skills")}</h4>
          {chips(v.preferred_skills, "neutral")}
        </div>
        <DefList items={[
          [t("vacancy.majors"), names(v.majors)],
          [t("vacancy.period"), <span dir="ltr">{formatDate(v.training_start)} – {formatDate(v.training_end)}</span>],
          ...(v.target_universities.length > 0 ? [[t("vacancy.universities"), names(v.target_universities)] as [string, string]] : []),
        ]} />
      </div>
      <aside className="h-fit rounded-card border border-line bg-ground/60 p-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-ink-muted">{t("vacancy.about_company")}</p>
        <OrgName name={v.company_name} src={v.company_logo_url} size="md"
          detail={v.company_industry ? t(`industry.${v.company_industry}`) : v.city} />
        {v.company_about && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink">{v.company_about}</p>}
        {v.company_website && (
          <a href={v.company_website} target="_blank" rel="noopener noreferrer" dir="ltr"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold">
            <Icon name="external" className="h-4 w-4" />{v.company_website.replace(/^https?:\/\//, "")}
          </a>
        )}
        <RatingDetails r={v.company_rating} />
      </aside>
    </div>
  );
}

function VacancyCard({ v }: { v: Vacancy }) {
  const { t } = useTranslation();
  const { me } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const apply = useMutation({
    mutationFn: () => unwrap(api.POST("/api/v1/vacancies/{vacancy_id}/applications", { params: { path: { vacancy_id: v.id } } })),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["vacancies"] });
      void queryClient.invalidateQueries({ queryKey: ["applications"] });
    },
  });
  const verified = me?.verification_status === "verified";
  const open_ = canApply(me?.student_stage);
  const left = v.seats - v.seats_taken;
  return (
    <article className={`rounded-card border bg-white p-5 shadow-card transition-shadow hover:shadow-lift sm:p-6 ${open ? "border-primary-200 xl:col-span-2" : "border-line"}`}>
      <div className="flex flex-wrap items-start gap-4">
        <OrgLogo name={v.company_name} src={v.company_logo_url} size="lg" />
        <div className="min-w-0 grow basis-56">{/* on a phone the chips wrap below instead of squeezing the title */}
          <h2 className="text-lg font-bold leading-snug text-ink">{v.title}</h2>
          <p className="mt-0.5 text-sm font-medium text-ink">{v.company_name}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted">
            <span className="inline-flex items-center gap-1"><Icon name="mapPin" className="h-4 w-4" />{v.city}</span>
            {v.company_industry && <span className="inline-flex items-center gap-1"><Icon name="layers" className="h-4 w-4" />{t(`industry.${v.company_industry}`)}</span>}
            <RatingLine r={v.company_rating} />
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip tone="accent">{t(`training.${v.training_type}`)}</Chip>
          {v.already_applied ? <Chip tone="success" icon="check">{t("vacancy.applied")}</Chip>
            : !open_ ? null
              : v.eligible ? <Chip tone="success">{t("vacancy.eligible")}</Chip>
                : <Chip tone="warning">{t(`ineligible.${v.ineligible_reason ?? "not_enrolled"}`)}</Chip>}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
        <span className="inline-flex items-center gap-1.5"><Icon name="calendar" className="h-4 w-4" />{t("vacancy.deadline")}: <span dir="ltr" className="font-medium text-ink">{formatDateTime(v.application_deadline)}</span></span>
        <span className="inline-flex items-center gap-1.5"><Icon name="users" className="h-4 w-4" />{t("vacancy.seats")}: <span dir="ltr" className="font-medium text-ink">{left} / {v.seats}</span></span>
        {v.min_gpa && <span className="inline-flex items-center gap-1.5"><Icon name="target" className="h-4 w-4" />{t("vacancy.min_gpa")}: <span className="font-medium text-ink">{v.min_gpa}</span></span>}
      </div>
      {open && <VacancyDetails v={v} />}
      <ErrorBox error={apply.error} />
      {apply.isSuccess && <div className="mt-3"><Notice tone="success">{t("vacancy.applied_note")}</Notice></div>}
      <div className="mt-5 flex flex-wrap gap-2">
        {verified && open_ && !v.already_applied && (
          <Button icon="send" busy={apply.isPending} disabled={!v.eligible} onClick={() => apply.mutate()}>{t("vacancy.apply")}</Button>
        )}
        <Button tone="secondary" offlineOk icon={open ? "chevronDown" : "eye"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? t("common.less") : t("common.details")}
        </Button>
      </div>
    </article>
  );
}

function Browse() {
  const { t, i18n } = useTranslation();
  const { me } = useAuth();
  const majors = useMajors();
  const [filters, setFilters] = useState({ q: "", city: "", training_type: "", major_id: "" });
  const [page, setPage] = useState(1);
  const query = Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) as Record<string, string>;
  const list = useQuery({
    queryKey: ["vacancies", query, page],
    queryFn: () => unwrap(api.GET("/api/v1/vacancies", { params: { query: { ...query, page, page_size: 10 } as never } })),
  });
  const set = (k: keyof typeof filters) => (e: { target: { value: string } }) => {
    setFilters({ ...filters, [k]: e.target.value });
    setPage(1);
  };
  const pages = list.data ? Math.max(1, Math.ceil(list.data.total / 10)) : 1;
  return (
    <>
      <StageNotice stage={me?.student_stage} verified={me?.verification_status === "verified"} />
      <Card className="mb-5" bodyClassName="flex flex-col gap-3">
        <p className="flex items-center gap-2 text-sm font-bold text-ink"><Icon name="filter" className="h-4 w-4" />{t("vacancy.filters")}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input label={t("vacancy.search")} value={filters.q} onChange={set("q")} />
          <Input label={t("field.city")} value={filters.city} onChange={set("city")} />
          <Select label={t("vacancy.training_type")} value={filters.training_type} onChange={set("training_type")}
            placeholder={t("common.all")} options={[{ value: "coop", label: t("training.coop") }, { value: "summer", label: t("training.summer") }]} />
          <Select label={t("field.major")} value={filters.major_id} onChange={set("major_id")} placeholder={t("common.all")}
            options={(majors.data ?? []).map((m) => ({ value: m.id ?? "", label: nameOf(m, i18n.language) }))} />
        </div>
      </Card>
      {list.isLoading && <Loading />}
      <ErrorBox error={list.error} />
      {list.data && list.data.total > 0 && <p className="mb-3 text-sm text-ink-muted">{t("vacancy.found", { n: list.data.total })}</p>}
      <div className="grid gap-4 xl:grid-cols-2">
        {(list.data?.items ?? []).map((v) => <VacancyCard key={v.id} v={v} />)}
      </div>
      {list.data?.items.length === 0 && <Empty icon="search">{t("common.no_results")}</Empty>}
      {pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <Button tone="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>{t("common.previous")}</Button>
          <span className="text-sm font-semibold" dir="ltr">{page} / {pages}</span>
          <Button tone="secondary" disabled={page >= pages} onClick={() => setPage(page + 1)}>{t("common.next")}</Button>
        </div>
      )}
    </>
  );
}

/** Why the student cannot apply now, and who acts next (CR-18). */
function StageNotice({ stage, verified }: { stage?: string | null; verified: boolean }) {
  const { t } = useTranslation();
  if (!verified) return <div className="mb-4"><Notice tone="warning">{t("vacancy.pending_note")}</Notice></div>;
  if (stage === "not_enrolled") return <div className="mb-4"><Notice tone="warning">{t("vacancy.not_enrolled_note")}</Notice></div>;
  if (stage && COMMITTED.includes(stage)) {
    return (
      <div className="mb-4">
        <Notice tone="info">
          {t(`vacancy.closed_${stage}`)}{" "}
          <Link to={stage === "accepted" ? "/student/applications" : "/student"} className="font-semibold">
            {t(stage === "accepted" ? "menu.applications" : "menu.home")}
          </Link>
        </Notice>
      </div>
    );
  }
  return null;
}

export default function Vacancies() {
  const { t } = useTranslation();
  const { me } = useAuth();
  // the ranked list is for a student who looks for training; the others browse (CR-18)
  const ranked = me?.verification_status === "verified" && me.student_stage === "searching";
  const [tab, setTab] = useState<"recommended" | "browse">(ranked ? "recommended" : "browse");
  return (
    <>
      <PageHeader icon="briefcase" title={t("vacancy.browse_title")} subtitle={t("vacancy.browse_subtitle")} />
      {ranked && <Tabs value={tab} onChange={setTab} items={[{ value: "recommended", label: t("match.tab"), icon: "sparkles" },
        { value: "browse", label: t("match.tab_browse"), icon: "search" }]} />}
      {tab === "recommended" && ranked ? <Recommended /> : <Browse />}
    </>
  );
}
