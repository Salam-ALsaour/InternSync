/** The company's trainees: report counts and attendance; each row opens the placement page (FR-REP-06, FR-ATT-01). */
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, unwrap } from "../../api/client";
import type { IconName } from "../../components/icons";
import { OrgName, Person } from "../../components/media";
import { ButtonLink, Card, Empty, ErrorBox, Loading, PageHeader, StatusChip, Table, Td } from "../../components/ui";
import { nameOf } from "../../lib/format";

/** Placements visible to the caller, with report counts; used by the company and the academic supervisor. */
export function PlacementTable({ title, subtitle, icon = "users" }: { title: string; subtitle?: string; icon?: IconName }) {
  const { t, i18n } = useTranslation();
  const list = useQuery({ queryKey: ["placements"], queryFn: () =>
    unwrap(api.GET("/api/v1/placements", { params: { query: { page_size: 100 } } })) });
  if (list.isLoading) return <Loading />;
  const rows = list.data?.items ?? [];
  return (
    <>
      <PageHeader icon={icon} title={title} subtitle={subtitle} />
      <ErrorBox error={list.error} />
      <Card>
        {rows.length === 0 ? <Empty icon="users" /> : (
          <Table head={[t("field.student"), t("field.company"), t("field.cycle"), t("report.accepted"),
            t("report.waiting"), t("status.late"), t("status.missing"), t("attendance.percent"), ""]}>
            {rows.map((p) => (
              <tr key={p.id}>
                <Td><Person name={nameOf(p.student, i18n.language)} src={p.student_photo_url} detail={p.student_email} />
                  {p.status !== "active" && <div className="mt-1.5"><StatusChip status={p.status} /></div>}</Td>
                <Td><OrgName name={p.company_name} src={p.company_logo_url} detail={p.vacancy_title} /></Td>
                <Td>{p.cycle_name}</Td>
                <Td><span dir="ltr">{p.reports.accepted} / {p.reports.total}</span></Td>
                <Td>{p.reports.submitted}</Td>
                <Td><span className={p.reports.late > 0 ? "font-semibold text-[#8A4B00]" : ""}>{p.reports.late}</span></Td>
                <Td><span className={p.reports.missing > 0 ? "font-semibold text-[#A61B1B]" : ""}>{p.reports.missing}</span></Td>
                <Td><span dir="ltr">{p.attendance_percent == null ? "—" : `${p.attendance_percent}%`}</span></Td>
                <Td><ButtonLink to={`/placements/${p.id}`} tone="secondary" size="sm">{t("common.open")}</ButtonLink></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}

export default function CompanyTrainees() {
  const { t } = useTranslation();
  return <PlacementTable title={t("menu.trainees")} subtitle={t("menu_hint.trainees")} />;
}
