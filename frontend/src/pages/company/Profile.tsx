/** The company's public profile (CR-15): the logo, the cover picture, the industry, and the description shown to
 *  students on every vacancy, with the company details (FR-ORG-04). The Company Admin edits it; other supervisors
 *  see it as students do. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { api, type S, unwrap } from "../../api/client";
import { Icon } from "../../components/icons";
import { Cover, OrgLogo, PictureInput } from "../../components/media";
import { Button, Card, ErrorBox, Input, Loading, Notice, PageHeader, Select, TextArea } from "../../components/ui";
import { useAuth, useMe } from "../../lib/auth";
import { formatDate } from "../../lib/format";

export const INDUSTRIES = ["technology", "data_ai", "cybersecurity", "telecom", "energy", "manufacturing", "logistics",
  "healthcare", "finance", "consulting", "retail", "government", "education", "construction"] as const;
type Industry = (typeof INDUSTRIES)[number];

type Company = S<"CompanyOut">;

/** The company as students see it: cover, logo, name, industry, city, website, and the description. */
export function CompanyCard({ company, children }: { company: Pick<Company, "name" | "city" | "website" | "industry" |
  "about" | "logo_url" | "cover_url"> & { verified?: boolean }; children?: React.ReactNode }) {
  const { t } = useTranslation();
  return (
    <section className="overflow-hidden rounded-card border border-line bg-white shadow-card">
      <Cover src={company.cover_url} name={company.name} className="h-36 sm:h-48" />
      <div className="relative px-5 pb-6 sm:px-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <OrgLogo name={company.name} src={company.logo_url} size="2xl" className="-mt-12 shadow-lift ring-4 ring-white sm:-mt-14" />
          {children}
        </div>
        <h2 className="mt-4 flex flex-wrap items-center gap-2 text-2xl font-bold text-ink">
          {company.name}
          {company.verified && <Icon name="badgeCheck" className="h-6 w-6 text-accent" label={t("status.verified")} />}
        </h2>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-muted">
          {company.industry && <li className="flex items-center gap-1.5"><Icon name="layers" className="h-4 w-4" />{t(`industry.${company.industry}`)}</li>}
          <li className="flex items-center gap-1.5"><Icon name="mapPin" className="h-4 w-4" />{company.city}</li>
          {company.website && (
            <li className="flex items-center gap-1.5">
              <Icon name="link" className="h-4 w-4" />
              <a href={company.website} target="_blank" rel="noopener noreferrer" dir="ltr" className="font-semibold">
                {company.website.replace(/^https?:\/\//, "")}
              </a>
            </li>
          )}
        </ul>
        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink">{company.about || t("company_profile.no_about")}</p>
      </div>
    </section>
  );
}

export default function CompanyProfile() {
  const { t } = useTranslation();
  const me = useMe();
  const { refresh } = useAuth();
  const companyId = me.organization.company_id ?? "";
  const queryClient = useQueryClient();
  const path = { params: { path: { company_id: companyId } } };
  const key = ["company", companyId];
  const company = useQuery({ queryKey: key, queryFn: () => unwrap(api.GET("/api/v1/companies/{company_id}", path)) });
  const [form, setForm] = useState({ city: "", website: "", industry: "", about: "" });
  useEffect(() => {
    if (company.data) {
      setForm({ city: company.data.city, website: company.data.website ?? "", industry: company.data.industry ?? "",
        about: company.data.about ?? "" });
    }
  }, [company.data]);
  const save = useMutation({
    mutationFn: () => unwrap(api.PATCH("/api/v1/companies/{company_id}", { ...path, body: {
      city: form.city, website: form.website || null, industry: (form.industry || null) as Industry | null,
      about: form.about } })),
    onSuccess: (c) => queryClient.setQueryData(key, c),
  });
  const picture = (value: unknown) => {
    queryClient.setQueryData(key, value as Company);
    void refresh();  // the menu shows the logo
  };
  if (company.isLoading) return <Loading />;
  if (!company.data) return <ErrorBox error={company.error} />;
  const c = company.data;
  const admin = me.is_company_admin;
  return (
    <>
      <PageHeader icon="building" title={t("menu.company_profile")} subtitle={t("company_profile.subtitle")} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <div>
            <p className="mb-2 text-sm font-semibold text-ink-muted">{t("company_profile.preview")}</p>
            <CompanyCard company={{ ...c, verified: c.status === "verified" }} />
          </div>
          {!admin && <Notice>{t("company_profile.admin_only")}</Notice>}
        </div>
        {admin && (
          <div className="flex flex-col gap-6">
            <Card icon="image" title={t("company_profile.pictures")} subtitle={t("picture.hint")}>
              <div className="flex flex-col gap-6">
                <PictureInput label={t("picture.logo")} hint={t("picture.logo_hint")} path={`/api/v1/companies/${companyId}/logo`}
                  current={c.logo_url} onSaved={picture} render={<OrgLogo name={c.name} src={c.logo_url} size="xl" />} />
                <PictureInput label={t("picture.cover")} hint={t("picture.cover_hint")} path={`/api/v1/companies/${companyId}/cover`}
                  current={c.cover_url} onSaved={picture}
                  render={<Cover src={c.cover_url} name={c.name} className="h-20 w-36 rounded-ctl" />} />
              </div>
            </Card>
            <Card icon="pencil" title={t("team.company")}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label={t("field.commercial_reg_no")} value={c.commercial_reg_no} disabled dir="ltr" />
                <Input label={t("field.city")} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                <Select label={t("company_profile.industry")} value={form.industry} placeholder={t("common.choose")}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })}
                  options={INDUSTRIES.map((i) => ({ value: i, label: t(`industry.${i}`) }))} />
                <Input label={t("field.website")} dir="ltr" value={form.website} placeholder="https://"
                  onChange={(e) => setForm({ ...form, website: e.target.value })} />
              </div>
              <div className="mt-4">
                <TextArea label={t("company_profile.about")} hint={t("company_profile.about_hint", { n: 1500 - form.about.length })}
                  rows={6} maxLength={1500} value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} />
              </div>
              <div className="mt-4 flex flex-col gap-3">
                <ErrorBox error={save.error} />
                {save.isSuccess && <Notice tone="success">{t("common.saved")}</Notice>}
                <div><Button icon="check" busy={save.isPending} onClick={() => save.mutate()}>{t("common.save")}</Button></div>
              </div>
              {c.verified_at && <p className="mt-4 text-xs text-ink-muted">{t("orgs.verified_at")} <span dir="ltr">{formatDate(c.verified_at)}</span></p>}
            </Card>
          </div>
        )}
      </div>
    </>
  );
}
