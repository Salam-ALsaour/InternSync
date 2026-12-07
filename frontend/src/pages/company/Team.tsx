/** The Company Admin's team: supervisors, invitations, deactivation (wireframe `CS_Team`, FR-AUT-06). The company
 *  details moved to the company profile page (CR-15). */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { api, unwrap } from "../../api/client";
import { Button, ButtonLink, Card, ErrorBox, Input, Loading, Notice, PageHeader } from "../../components/ui";
import { useMe } from "../../lib/auth";
import { MemberTable } from "../coordinator/Supervisors";

export function InviteForm({ onInvite, busy, error, done }: { onInvite: (b: { email: string; name_en: string; name_ar: string }) => void;
  busy: boolean; error: unknown; done: boolean }) {
  const { t } = useTranslation();
  const [v, setV] = useState({ email: "", name_en: "", name_ar: "" });
  useEffect(() => {
    if (done) setV({ email: "", name_en: "", name_ar: "" });
  }, [done]);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <Input label={t("field.name_ar")} value={v.name_ar} onChange={(e) => setV({ ...v, name_ar: e.target.value })} />
        <Input label={t("field.name_en")} dir="ltr" value={v.name_en} onChange={(e) => setV({ ...v, name_en: e.target.value })} />
        <Input label={t("field.email")} type="email" dir="ltr" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
      </div>
      <ErrorBox error={error} />
      {done && <Notice tone="success">{t("team.invited")}</Notice>}
      <div><Button icon="send" busy={busy} onClick={() => onInvite(v)}>{t("team.send_invitation")}</Button></div>
    </div>
  );
}

export default function CompanyTeam() {
  const { t } = useTranslation();
  const me = useMe();
  const companyId = me.organization.company_id ?? "";
  const queryClient = useQueryClient();
  const path = { params: { path: { company_id: companyId } } };
  const company = useQuery({ queryKey: ["company", companyId], queryFn: () => unwrap(api.GET("/api/v1/companies/{company_id}", path)) });
  const team = useQuery({ queryKey: ["team", companyId], queryFn: () => unwrap(api.GET("/api/v1/companies/{company_id}/supervisors", path)) });
  const invite = useMutation({
    mutationFn: (body: { email: string; name_en: string; name_ar: string }) =>
      unwrap(api.POST("/api/v1/companies/{company_id}/invitations", { ...path, body })),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["team", companyId] }),
  });
  if (!me.is_company_admin) return <Notice tone="warning">{t("team.admin_only")}</Notice>;
  if (company.isLoading || team.isLoading) return <Loading />;
  return (
    <>
      <PageHeader icon="userPlus" title={t("menu.team")} subtitle={company.data?.name}
        actions={<ButtonLink to="/company/profile" tone="secondary" icon="building">{t("menu.company_profile")}</ButtonLink>} />
      <div className="flex flex-col gap-6">
        <Card icon="users" title={t("team.members")}>
          <MemberTable rows={team.data ?? []} queryKey={["team", companyId]} selfId={me.id} />
        </Card>
        <Card icon="mail" title={t("team.invite")}>
          <InviteForm onInvite={(b) => invite.mutate(b)} busy={invite.isPending} error={invite.error} done={invite.isSuccess} />
        </Card>
      </div>
    </>
  );
}
