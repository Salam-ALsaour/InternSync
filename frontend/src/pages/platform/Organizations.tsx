/** Universities, colleges, and companies (wireframe `PA_Organizations`, FR-ORG-01, FR-ORG-04), with their logos
 *  and cover pictures (CR-15): the Platform Admin uploads a university's official logo or a photo of its campus. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { api, type S, unwrap } from "../../api/client";
import { Cover, OrgLogo, OrgName, PictureInput } from "../../components/media";
import { Button, Card, Dialog, Empty, ErrorBox, Input, Loading, Notice, PageHeader, Select, StatusChip, Table, Tabs, Td, TextArea } from "../../components/ui";
import { formatDate, nameOf } from "../../lib/format";

function UniversityForm({ uni, onDone }: { uni?: S<"UniversityOut">; onDone: () => void }) {
  const { t } = useTranslation();
  const [v, setV] = useState({ name_ar: uni?.name_ar ?? "", name_en: uni?.name_en ?? "", domains: uni?.email_domains.join(", ") ?? "",
    gpa_scale: uni ? String(uni.gpa_scale) : "5.00" });
  const body = () => ({ name_ar: v.name_ar, name_en: v.name_en, gpa_scale: v.gpa_scale,
    email_domains: v.domains.split(/[,\s]+/).map((d) => d.trim().toLowerCase()).filter(Boolean) });
  const save = useMutation({
    mutationFn: () => uni
      ? unwrap(api.PATCH("/api/v1/universities/{university_id}", { params: { path: { university_id: uni.id } }, body: body() as never }))
      : unwrap(api.POST("/api/v1/universities", { body: body() as never })),
    onSuccess: onDone,
  });
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label={t("field.name_ar")} value={v.name_ar} onChange={(e) => setV({ ...v, name_ar: e.target.value })} />
        <Input label={t("field.name_en")} dir="ltr" value={v.name_en} onChange={(e) => setV({ ...v, name_en: e.target.value })} />
        <Input label={t("orgs.email_domains")} dir="ltr" value={v.domains} onChange={(e) => setV({ ...v, domains: e.target.value })} hint={t("orgs.domains_hint")} />
        <Select label={t("orgs.gpa_scale")} value={v.gpa_scale} onChange={(e) => setV({ ...v, gpa_scale: e.target.value })}
          options={[{ value: "5.00", label: "5.00" }, { value: "4.00", label: "4.00" }]} />
      </div>
      <ErrorBox error={save.error} />
      <div><Button busy={save.isPending} onClick={() => save.mutate()}>{t("common.save")}</Button></div>
    </div>
  );
}

/** FR-ORG-07: the coordinator role of a college, or the Company Admin right of a company, moves to another active
 *  member of the same organization, with a reason kept in the audit log. */
function TransferDialog({ target, onClose }: { target: { kind: "college" | "company"; id: string; name: string } | null;
  onClose: () => void }) {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [userId, setUserId] = useState("");
  const [reason, setReason] = useState("");
  const members = useQuery({ queryKey: ["transfer-candidates", target?.kind, target?.id], enabled: !!target, queryFn: () =>
    target?.kind === "college"
      ? unwrap(api.GET("/api/v1/colleges/{college_id}/academic-supervisors", { params: { path: { college_id: target.id } } }))
      : unwrap(api.GET("/api/v1/companies/{company_id}/supervisors", { params: { path: { company_id: target?.id ?? "" } } })) });
  const close = () => {
    setUserId("");
    setReason("");
    onClose();
  };
  const transfer = useMutation({
    mutationFn: async () => {
      if (target?.kind === "college") {
        await unwrap(api.POST("/api/v1/colleges/{college_id}/coordinator/transfer", { params: { path: { college_id: target.id } },
          body: { user_id: userId, reason } }));
      } else {
        await unwrap(api.POST("/api/v1/companies/{company_id}/admin/transfer", { params: { path: { company_id: target?.id ?? "" } },
          body: { user_id: userId, reason } }));
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-universities"] });
      void queryClient.invalidateQueries({ queryKey: ["companies"] });
      close();
    },
  });
  const options = (members.data ?? []).filter((m) => m.is_active && !m.invitation_pending && !m.is_company_admin)
    .map((m) => ({ value: m.id, label: `${nameOf(m, i18n.language)} (${m.email})` }));
  return (
    <Dialog open={!!target} title={target ? `${t(target.kind === "college" ? "orgs.transfer_coordinator" : "orgs.transfer_admin")} – ${target.name}` : ""}
      onClose={close}>
      <p className="mb-3 text-sm text-ink-muted">{t(target?.kind === "college" ? "orgs.transfer_coordinator_note" : "orgs.transfer_admin_note")}</p>
      {members.isLoading ? <Loading /> : (
        <div className="flex flex-col gap-3">
          <Select label={t("orgs.new_holder")} value={userId} onChange={(e) => setUserId(e.target.value)}
            placeholder={t("common.choose")} options={options} />
          {options.length === 0 && <Notice tone="warning">{t("orgs.no_candidates")}</Notice>}
          <TextArea label={t("common.reason")} value={reason} onChange={(e) => setReason(e.target.value)} />
          <ErrorBox error={members.error ?? transfer.error} />
          <div className="flex gap-2">
            <Button busy={transfer.isPending} disabled={!userId || !reason.trim()} onClick={() => transfer.mutate()}>{t("orgs.transfer")}</Button>
            <Button tone="secondary" onClick={close}>{t("common.cancel")}</Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}

type PictureTarget = { kind: "universities" | "companies"; id: string; name: string; logo?: string | null;
  cover?: string | null };

/** The logo and the cover picture of a university or a company. */
function PicturesDialog({ target, onClose }: { target: PictureTarget | null; onClose: () => void }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [current, setCurrent] = useState<PictureTarget | null>(null);
  const shown = current && target && current.id === target.id ? current : target;
  const saved = (value: unknown) => {
    const v = value as { logo_url?: string | null; cover_url?: string | null };
    if (shown) setCurrent({ ...shown, logo: v.logo_url, cover: v.cover_url });
    void queryClient.invalidateQueries({ queryKey: ["admin-universities"] });
    void queryClient.invalidateQueries({ queryKey: ["companies"] });
    void queryClient.invalidateQueries({ queryKey: ["showcase"] });
  };
  return (
    <Dialog open={!!target} title={shown ? `${t("orgs.pictures")} – ${shown.name}` : ""} onClose={() => { setCurrent(null); onClose(); }}>
      {shown && (
        <div className="flex flex-col gap-6">
          <p className="text-sm text-ink-muted">{t(shown.kind === "universities" ? "orgs.pictures_university_note" : "picture.hint")}</p>
          <PictureInput label={t("picture.logo")} hint={t("picture.logo_hint")} path={`/api/v1/${shown.kind}/${shown.id}/logo`}
            current={shown.logo} onSaved={saved}
            render={<OrgLogo name={shown.name} src={shown.logo} size="xl" icon={shown.kind === "universities" ? "landmark" : "building"} />} />
          <PictureInput label={t("picture.cover")} hint={t("picture.cover_hint")} path={`/api/v1/${shown.kind}/${shown.id}/cover`}
            current={shown.cover} onSaved={saved} render={<Cover src={shown.cover} name={shown.name} className="h-20 w-36 rounded-ctl" />} />
        </div>
      )}
    </Dialog>
  );
}

function Universities() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const list = useQuery({ queryKey: ["admin-universities"], queryFn: () => unwrap(api.GET("/api/v1/admin/universities")) });
  const [editing, setEditing] = useState<S<"UniversityOut"> | "new" | null>(null);
  const [college, setCollege] = useState<{ uni: string; name_ar: string; name_en: string } | null>(null);
  const [transferring, setTransferring] = useState<{ kind: "college"; id: string; name: string } | null>(null);
  const [pictures, setPictures] = useState<PictureTarget | null>(null);
  const refresh = () => {
    setEditing(null);
    setCollege(null);
    void queryClient.invalidateQueries({ queryKey: ["admin-universities"] });
    void queryClient.invalidateQueries({ queryKey: ["universities"] });
  };
  const toggleUni = useMutation({ mutationFn: (u: S<"UniversityOut">) => unwrap(api.PATCH("/api/v1/universities/{university_id}",
    { params: { path: { university_id: u.id } }, body: { is_active: !u.is_active } })), onSuccess: refresh });
  const toggleCollege = useMutation({ mutationFn: (c: S<"CollegeOut">) => unwrap(api.PATCH("/api/v1/colleges/{college_id}",
    { params: { path: { college_id: c.id } }, body: { is_active: !c.is_active } })), onSuccess: refresh });
  const addCollege = useMutation({ mutationFn: () => unwrap(api.POST("/api/v1/universities/{university_id}/colleges",
    { params: { path: { university_id: college?.uni ?? "" } }, body: { name_ar: college?.name_ar ?? "", name_en: college?.name_en ?? "" } })),
  onSuccess: refresh });
  if (list.isLoading) return <Loading />;
  return (
    <div className="flex flex-col gap-6">
      <div><Button icon="plus" onClick={() => setEditing("new")}>{t("orgs.new_university")}</Button></div>
      <ErrorBox error={list.error ?? toggleUni.error ?? toggleCollege.error} />
      {(list.data ?? []).map((u) => (
        <section key={u.id} className="overflow-hidden rounded-card border border-line bg-white shadow-card">
          <Cover src={u.cover_url} name={u.name_en} className="h-24 sm:h-28" />
          <div className="relative p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div className="flex min-w-0 items-end gap-4">
              <OrgLogo name={nameOf(u, i18n.language)} src={u.logo_url} size="xl" icon="landmark" className="-mt-14 shadow-lift ring-4 ring-white" />
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-ink">{nameOf(u, i18n.language)}</h2>
                <p className="text-sm text-ink-muted"><span dir="ltr">{u.email_domains.join(", ") || "—"}</span> · {t("orgs.gpa_scale")} {u.gpa_scale}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip status={u.is_active ? "active" : "inactive"} label={t(u.is_active ? "team.active" : "team.inactive")} />
              <Button tone="ghost" size="sm" icon="image" offlineOk onClick={() => setPictures({ kind: "universities", id: u.id, name: nameOf(u, i18n.language), logo: u.logo_url, cover: u.cover_url })}>{t("orgs.pictures")}</Button>
              <Button tone="ghost" size="sm" icon="pencil" offlineOk onClick={() => setEditing(u)}>{t("common.edit")}</Button>
              <Button tone="ghost" size="sm" icon={u.is_active ? "lock" : "check"} onClick={() => toggleUni.mutate(u)}>{t(u.is_active ? "team.deactivate" : "team.reactivate")}</Button>
            </div>
          </div>
          <Table head={[t("field.college"), t("report.status"), ""]}>
            {u.colleges.map((c) => (
              <tr key={c.id}>
                <Td>{nameOf(c, i18n.language)}</Td>
                <Td><StatusChip status={c.is_active ? "active" : "inactive"} label={t(c.is_active ? "team.active" : "team.inactive")} /></Td>
                <Td>
                  <div className="flex flex-wrap gap-1">
                    <Button tone="ghost" size="sm" onClick={() => toggleCollege.mutate(c)}>{t(c.is_active ? "team.deactivate" : "team.reactivate")}</Button>
                    <Button tone="ghost" size="sm" icon="userCheck" onClick={() => setTransferring({ kind: "college", id: c.id, name: nameOf(c, i18n.language) })}>
                      {t("orgs.transfer_coordinator")}</Button>
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
          <Button tone="secondary" icon="plus" className="mt-4" offlineOk onClick={() => setCollege({ uni: u.id, name_ar: "", name_en: "" })}>{t("orgs.add_college")}</Button>
          </div>
        </section>
      ))}
      <TransferDialog target={transferring} onClose={() => setTransferring(null)} />
      <PicturesDialog target={pictures} onClose={() => setPictures(null)} />
      <Dialog open={!!editing} title={editing === "new" ? t("orgs.new_university") : t("common.edit")} onClose={() => setEditing(null)}>
        {editing && <UniversityForm uni={editing === "new" ? undefined : editing} onDone={refresh} />}
      </Dialog>
      <Dialog open={!!college} title={t("orgs.add_college")} onClose={() => setCollege(null)}>
        {college && (
          <div className="flex flex-col gap-3">
            <Input label={t("field.name_ar")} value={college.name_ar} onChange={(e) => setCollege({ ...college, name_ar: e.target.value })} />
            <Input label={t("field.name_en")} dir="ltr" value={college.name_en} onChange={(e) => setCollege({ ...college, name_en: e.target.value })} />
            <ErrorBox error={addCollege.error} />
            <div><Button busy={addCollege.isPending} onClick={() => addCollege.mutate()}>{t("common.save")}</Button></div>
          </div>
        )}
      </Dialog>
    </div>
  );
}

function Companies() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const list = useQuery({ queryKey: ["companies", status], queryFn: () =>
    unwrap(api.GET("/api/v1/companies", { params: { query: { ...(status ? { status } : {}), page_size: 100 } } })) });
  const [suspending, setSuspending] = useState<S<"CompanyOut"> | null>(null);
  const [transferring, setTransferring] = useState<{ kind: "company"; id: string; name: string } | null>(null);
  const [pictures, setPictures] = useState<PictureTarget | null>(null);
  const [reason, setReason] = useState("");
  const refresh = () => {
    setSuspending(null);
    void queryClient.invalidateQueries({ queryKey: ["companies"] });
  };
  const suspend = useMutation({ mutationFn: () => unwrap(api.POST("/api/v1/companies/{company_id}/suspend",
    { params: { path: { company_id: suspending?.id ?? "" } }, body: { reason } })), onSuccess: refresh });
  const reactivate = useMutation({ mutationFn: (id: string) => unwrap(api.POST("/api/v1/companies/{company_id}/reactivate",
    { params: { path: { company_id: id } } })), onSuccess: refresh });
  return (
    <Card>
      <div className="mb-4 max-w-xs">
        <Select label={t("report.status")} value={status} onChange={(e) => setStatus(e.target.value)} placeholder={t("common.all")}
          options={["pending", "verified", "rejected", "suspended"].map((s) => ({ value: s, label: t(`status.${s}`) }))} />
      </div>
      <ErrorBox error={list.error ?? reactivate.error} />
      {list.isLoading ? <Loading /> : (list.data?.items ?? []).length === 0 ? <Empty icon="building" /> : (
        <Table head={[t("field.company_name"), t("field.commercial_reg_no"), t("field.city"), t("team.company_admin"), t("orgs.verified_at"), t("report.status"), ""]}>
          {(list.data?.items ?? []).map((c) => (
            <tr key={c.id}>
              <Td><OrgName name={c.name} src={c.logo_url} detail={[c.industry ? t(`industry.${c.industry}`) : null, t("orgs.supervisors_n", { n: c.supervisors })].filter(Boolean).join(" · ")} /></Td>
              <Td><span dir="ltr">{c.commercial_reg_no}</span></Td>
              <Td>{c.city}</Td>
              <Td>{c.admin ? <span dir="ltr">{c.admin.email}</span> : "—"}</Td>
              <Td>{formatDate(c.verified_at)}</Td>
              <Td><StatusChip status={c.status} /></Td>
              <Td>
                <div className="flex flex-wrap gap-1">
                  <Button tone="ghost" size="sm" icon="image" offlineOk onClick={() => setPictures({ kind: "companies", id: c.id, name: c.name, logo: c.logo_url, cover: c.cover_url })}>{t("orgs.pictures")}</Button>
                  {c.status === "verified" && <Button tone="ghost" size="sm" onClick={() => { setSuspending(c); setReason(""); }}>{t("orgs.suspend")}</Button>}
                  {c.status === "verified" && c.supervisors > 1 &&
                    <Button tone="ghost" size="sm" onClick={() => setTransferring({ kind: "company", id: c.id, name: c.name })}>{t("orgs.transfer_admin")}</Button>}
                  {c.status === "suspended" && <Button tone="ghost" size="sm" onClick={() => reactivate.mutate(c.id)}>{t("team.reactivate")}</Button>}
                </div>
              </Td>
            </tr>
          ))}
        </Table>
      )}
      <TransferDialog target={transferring} onClose={() => setTransferring(null)} />
      <PicturesDialog target={pictures} onClose={() => setPictures(null)} />
      <Dialog open={!!suspending} title={t("orgs.suspend")} onClose={() => setSuspending(null)}>
        <TextArea label={t("common.reason")} value={reason} onChange={(e) => setReason(e.target.value)} />
        <ErrorBox error={suspend.error} />
        <div className="mt-4 flex gap-2">
          <Button tone="danger" busy={suspend.isPending} disabled={!reason.trim()} onClick={() => suspend.mutate()}>{t("orgs.suspend")}</Button>
          <Button tone="secondary" onClick={() => setSuspending(null)}>{t("common.cancel")}</Button>
        </div>
      </Dialog>
    </Card>
  );
}

export default function Organizations() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<"universities" | "companies">("universities");
  return (
    <>
      <PageHeader icon="landmark" title={t("menu.organizations")} subtitle={t("menu_hint.organizations")} />
      <Tabs value={tab} onChange={setTab} items={[{ value: "universities", label: t("orgs.universities"), icon: "landmark" },
        { value: "companies", label: t("orgs.companies"), icon: "building" }]} />
      {tab === "universities" ? <Universities /> : <Companies />}
    </>
  );
}
