/** Public certificate check (wireframe `Verify_Mobile`, FR-CER-02): no login; Valid, Revoked, or Not found, with
 *  the name, university, college, cycle, company, and training dates. Never the grade. */
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { api, unwrap } from "../../api/client";
import { Icon } from "../../components/icons";
import { Button, Card, DefList, ErrorBox, Input, Loading } from "../../components/ui";
import { formatDate } from "../../lib/format";

function Result({ code }: { code: string }) {
  const { t, i18n } = useTranslation();
  const ar = i18n.language === "ar";
  const q = useQuery({ queryKey: ["public-certificate", code], queryFn: () =>
    unwrap(api.GET("/api/v1/public/certificates/{code}", { params: { path: { code } } })) });
  if (q.isLoading) return <Loading />;
  if (!q.data) return <ErrorBox error={q.error} />;
  const c = q.data;
  if (c.status === "not_found") {
    return <div role="status" className="flex items-start gap-3 rounded-card border border-[#E9B8B8] bg-[#FCE8E8] p-5 text-[#A61B1B]">
      <Icon name="alert" className="mt-0.5 h-6 w-6" />
      <p className="text-lg font-bold">{t("verify.not_found")}</p></div>;
  }
  const valid = c.status === "valid";
  const pick = (n?: { en: string; ar: string } | null) => (n ? (ar ? n.ar : n.en) : "—");
  return (
    <div className="flex flex-col gap-4">
      <div role="status" className={`flex items-center gap-3 rounded-card border p-5 ${valid ? "border-[#BFE0C8] bg-[#E3F3E7] text-[#1E6B34]" : "border-[#E9B8B8] bg-[#FCE8E8] text-[#A61B1B]"}`}>
        <Icon name={valid ? "badgeCheck" : "x"} className="h-8 w-8" />
        <p className="text-xl font-bold">{valid ? t("verify.valid") : t("verify.revoked")}</p>
      </div>
      <Card>
        <DefList items={[
          [t("verify.student"), c.name_removed ? t("verify.name_removed") : pick(c.student_name)],
          [t("verify.university"), pick(c.university)],
          [t("verify.college"), pick(c.college)],
          [t("verify.cycle"), c.cycle],
          [t("verify.company"), c.company],
          [t("verify.dates"), <span dir="ltr">{formatDate(c.training_start ?? "")} – {formatDate(c.training_end ?? "")}</span>],
        ]} />
        <p className="mt-4 text-xs text-ink-muted">{t("verify.no_grade")}</p>
      </Card>
    </div>
  );
}

export default function Verify() {
  const { t } = useTranslation();
  const { code = "" } = useParams();
  const navigate = useNavigate();
  const [typed, setTyped] = useState(code);
  return (
    <div className="bg-gradient-to-b from-primary-50/70 to-white">
    <div className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-12 sm:px-6 sm:py-16">
      <div className="text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-glow">
          <Icon name="qr" className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-3xl font-bold text-ink">{t("verify.title")}</h1>
        <p className="mx-auto mt-2 max-w-lg text-ink-muted">{t("verify.intro")}</p>
      </div>
      <form className="flex flex-wrap items-end gap-3 rounded-card border border-line bg-white p-5 shadow-card" onSubmit={(e) => {
        e.preventDefault();
        const clean = typed.replace(/[\s-]+/g, "").toUpperCase();
        if (clean) navigate(`/verify/${clean}`);
      }}>
        <div className="min-w-[15rem] flex-1">
          <Input label={t("verify.code")} value={typed} dir="ltr" autoCapitalize="characters" spellCheck={false}
            placeholder="XXXX-XXXX-XXXX" onChange={(e) => setTyped(e.target.value)} />
        </div>
        <Button type="submit" icon="search" disabled={!typed.trim()}>{t("verify.check")}</Button>
      </form>
      {code && <Result code={code} />}
    </div>
    </div>
  );
}
