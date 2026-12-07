/** The company's vacancies: the supervisor's own, or all of the company for the Company Admin (FR-VAC-01). */
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, unwrap } from "../../api/client";
import { ButtonLink, Card, Chip, Empty, ErrorBox, Loading, PageHeader, StatCard, StatusChip, Table, Td } from "../../components/ui";
import { useMe } from "../../lib/auth";
import { formatDateTime, nameOf } from "../../lib/format";

export default function CompanyVacancies() {
  const { t, i18n } = useTranslation();
  const me = useMe();
  const list = useQuery({ queryKey: ["company-vacancies"], queryFn: () =>
    unwrap(api.GET("/api/v1/vacancies", { params: { query: { page_size: 100 } } })) });
  if (list.isLoading) return <Loading />;
  const rows = (list.data?.items ?? []).filter((v) => me.is_company_admin || v.company_supervisor.id === me.id);
  return (
    <>
      <PageHeader icon="briefcase" title={t("company.vacancies_title")} subtitle={t("menu_hint.company_vacancies")}
        actions={<ButtonLink to="/company/vacancies/new" icon="plus">{t("company.new_vacancy")}</ButtonLink>} />
      <ErrorBox error={list.error} />
      {rows.length > 0 && (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <StatCard icon="briefcase" label={t("company.stat_open")} value={rows.filter((v) => v.status === "published").length} tone="accent" />
          <StatCard icon="pencil" label={t("company.stat_drafts")} value={rows.filter((v) => v.status === "draft").length} tone="neutral" />
          <StatCard icon="users" label={t("company.stat_applicants")} value={rows.reduce((n, v) => n + (v.applicants ?? 0), 0)} />
        </div>
      )}
      <Card>
        {rows.length === 0 ? <Empty icon="briefcase" action={<ButtonLink to="/company/vacancies/new" icon="plus">{t("company.new_vacancy")}</ButtonLink>}>{t("company.no_vacancies")}</Empty> : (
          <Table head={[t("vacancy.title"), t("field.company_supervisor"), t("vacancy.deadline"), t("vacancy.seats"),
            t("company.applicants"), t("report.status"), ""]}>
            {rows.map((v) => (
              <tr key={v.id}>
                <Td><p className="font-semibold text-ink">{v.title}</p><p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">{v.city}<Chip tone="accent">{t(`training.${v.training_type}`)}</Chip></p></Td>
                <Td>{nameOf(v.company_supervisor, i18n.language)}</Td>
                <Td><span dir="ltr">{formatDateTime(v.application_deadline)}</span></Td>
                <Td><span dir="ltr">{v.seats_taken} / {v.seats}</span></Td>
                <Td><span className="font-semibold">{v.applicants ?? 0}</span></Td>
                <Td><StatusChip status={v.status} /></Td>
                <Td>
                  <div className="flex flex-wrap gap-2">
                    <ButtonLink to={`/company/vacancies/${v.id}`} tone="secondary" size="sm" icon="pencil">{t("common.open")}</ButtonLink>
                    {v.status !== "draft" && <ButtonLink to={`/company/vacancies/${v.id}/applicants`} tone="ghost" size="sm" icon="users">{t("company.applicants")}</ButtonLink>}
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
