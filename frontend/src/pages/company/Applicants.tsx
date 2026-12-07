/** Applicants of one vacancy with accept and decline (wireframe `CS_Applicants`, FR-VAC-06), ranked by the fit
 *  when applying (advisory), with each student's photo and university logo (CR-15). */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { api, openFile, unwrap } from "../../api/client";
import { Icon } from "../../components/icons";
import { Avatar, OrgLogo } from "../../components/media";
import { Button, Card, Chip, Empty, ErrorBox, Loading, PageHeader, StatusChip } from "../../components/ui";
import { formatDateTime, nameOf } from "../../lib/format";

export default function Applicants() {
  const { t, i18n } = useTranslation();
  const { vacancyId = "" } = useParams();
  const queryClient = useQueryClient();
  const [error, setError] = useState<unknown>(null);
  const vacancy = useQuery({ queryKey: ["vacancy", vacancyId], queryFn: () =>
    unwrap(api.GET("/api/v1/vacancies/{vacancy_id}", { params: { path: { vacancy_id: vacancyId } } })) });
  const key = ["applicants", vacancyId];
  const list = useQuery({ queryKey: key, queryFn: () =>
    unwrap(api.GET("/api/v1/vacancies/{vacancy_id}/applications", { params: { path: { vacancy_id: vacancyId } } })) });
  const decide = useMutation({
    mutationFn: ({ id, accept }: { id: string; accept: boolean }) => unwrap(accept
      ? api.POST("/api/v1/applications/{application_id}/accept", { params: { path: { application_id: id } } })
      : api.POST("/api/v1/applications/{application_id}/decline", { params: { path: { application_id: id } } })),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: key }),
  });
  if (list.isLoading) return <Loading />;
  const rows = list.data ?? [];
  const lang = i18n.language;
  return (
    <>
      <PageHeader icon="users" title={t("company.applicants")} subtitle={vacancy.data?.title}
        back={{ to: `/company/vacancies/${vacancyId}`, label: t("company.back_to_vacancy") }} />
      <ErrorBox error={list.error ?? decide.error ?? error} />
      {rows.length === 0 ? <Empty icon="users">{t("company.no_applicants")}</Empty> : (
        <div className="grid gap-4 2xl:grid-cols-2">
          {rows.map((a) => {
            const name = lang === "en" ? a.student_name_en : a.student_name_ar;
            const university = lang === "en" ? a.university_en : a.university_ar;
            const fit = a.fit_score !== null && a.fit_score !== undefined ? Math.round(Number(a.fit_score)) : null;
            return (
              <Card key={a.id}>
                <div className="flex flex-wrap items-start gap-4">
                  <Avatar name={name} src={a.student_photo_url} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-ink">{name}</h2>
                      <StatusChip status={a.status} />
                    </div>
                    <p className="mt-0.5 text-sm text-ink">{lang === "en" ? a.major_en : a.major_ar}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
                      <OrgLogo name={university} src={a.university_logo_url} size="xs" icon="landmark" />
                      {university}
                    </p>
                  </div>
                  {fit !== null && (
                    <div className="w-full rounded-ctl border border-[#F3D3B5] bg-advisory-bg p-3 text-advisory-fg sm:w-44">
                      <p className="flex items-center gap-1 text-xs font-semibold"><Icon name="sparkles" className="h-3.5 w-3.5" />{t(a.match_mode === "basic" ? "company.fit_basic" : "company.fit")}</p>
                      <p className="mt-1 text-2xl font-bold" dir="ltr">{fit}%</p>
                      <div className="mt-1 h-1.5 rounded-full bg-[#F3D3B5]"><div className="h-1.5 rounded-full bg-advisory-fg" style={{ width: `${fit}%` }} /></div>
                    </div>
                  )}
                </div>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-muted">
                  <span className="inline-flex items-center gap-1.5"><Icon name="target" className="h-4 w-4" />{t("field.gpa")}: <b className="text-ink" dir="ltr">{a.gpa}</b></span>
                  <span className="inline-flex items-center gap-1.5"><Icon name="clock" className="h-4 w-4" />{t("applications.applied_at")}: <span dir="ltr">{formatDateTime(a.created_at)}</span></span>
                </div>
                {a.skills.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {a.skills.map((s) => <Chip key={s.id} tone="info">{nameOf(s, lang)}</Chip>)}
                  </div>
                )}
                <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                  {a.status === "submitted" && (
                    <>
                      <Button icon="check" busy={decide.isPending && decide.variables?.id === a.id && decide.variables.accept}
                        onClick={() => decide.mutate({ id: a.id, accept: true })}>{t("company.accept")}</Button>
                      <Button tone="danger" icon="x" busy={decide.isPending && decide.variables?.id === a.id && !decide.variables.accept}
                        onClick={() => decide.mutate({ id: a.id, accept: false })}>{t("company.decline")}</Button>
                    </>
                  )}
                  {a.cv_file_id && <Button tone="secondary" icon="fileText" onClick={() => openFile(a.cv_file_id as string).catch(setError)}>{t("company.view_cv")}</Button>}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
