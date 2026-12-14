/** Login (wireframe `Login`, FR-AUT-01), in the sign-in frame of CR-15, with the quick demo sign-in (CR-13): every
 *  demo account, grouped by who the person is, each with the organization and the role (CR-18), on the local copy only
 *  (CR-19). */
import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useShowcase } from "../../components/Layout";
import { Icon, type IconName } from "../../components/icons";
import { Avatar, OrgLogo } from "../../components/media";
import { Button, ErrorBox, Input, Notice } from "../../components/ui";
import { landing, useAuth } from "../../lib/auth";
import { DEMO_GROUPS, DEMO_ORGS, type DemoAccount, type DemoGroup, type DemoOrgKey, type DemoStage, type Text,
  demoAccounts, groupOf, sections } from "../../lib/demo";
import { useOnline } from "../../lib/online";

const DEMO = demoAccounts();
type Account = DemoAccount & { password: string };

const GROUP_ICONS: Record<DemoGroup, IconName> = {
  students: "cap", companies: "building", university: "landmark", platform: "shieldCheck",
};
const STAGE_ICONS: Record<DemoStage, IconName> = {
  placed: "briefcase", accepted: "checkCircle", applied: "send", new: "sparkles", former: "award",
};

/** CR-18: the demo accounts in tabs (students, companies, university, platform), then by stage or organization. */
function DemoSignIn({ accounts, disabled, onPick }: { accounts: Account[]; disabled: boolean;
  onPick: (a: Account) => void }) {
  const { t, i18n } = useTranslation();
  const showcase = useShowcase();
  const lang: keyof Text = i18n.language === "ar" ? "ar" : "en";
  const groups = DEMO_GROUPS.filter((g) => accounts.some((a) => groupOf(a) === g));
  const [group, setGroup] = useState<DemoGroup>(groups[0]);
  const logo = (org: DemoOrgKey) => {
    const o = DEMO_ORGS[org];
    if (o.kind === "company") return showcase.data?.companies.find((c) => c.name === o.name.en)?.logo_url;
    if ("parent" in o) return showcase.data?.universities.find((u) => u.name_en === o.parent.en)?.logo_url;
    return undefined;
  };
  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card sm:p-6" aria-labelledby="demo-title">
      <div className="mb-3 flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-ctl bg-accent-soft text-accent-strong">
          <Icon name="zap" className="h-5 w-5" />
        </span>
        <div>
          <h2 id="demo-title" className="text-base font-bold text-ink">{t("demo.title")}</h2>
          <p className="text-sm text-ink-muted">{t("demo.hint")}</p>
        </div>
      </div>
      <div role="tablist" className={`grid gap-1 rounded-ctl bg-ground p-1 ${groups.length > 3 ? "grid-cols-4" : "grid-cols-3"}`}>
        {groups.map((g) => (
          <button key={g} type="button" role="tab" aria-selected={group === g} onClick={() => setGroup(g)}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-xs font-semibold transition-colors ${group === g ? "bg-white text-primary shadow-card" : "text-ink-muted hover:text-ink"}`}>
            <span className="inline-flex items-center gap-1">
              <Icon name={GROUP_ICONS[g]} className="h-4 w-4" />
              <span dir="ltr">{accounts.filter((a) => groupOf(a) === g).length}</span>
            </span>
            <span className="text-center leading-tight">{t(`demo.group.${g}`)}</span>
          </button>
        ))}
      </div>
      <div className="thin-scroll mt-1 max-h-[30rem] overflow-y-auto pe-1" role="tabpanel" data-testid="demo-login">
        {sections(accounts, group).map((s) => {
          const org = s.org ? DEMO_ORGS[s.org] : undefined;
          return (
            <div key={s.key} className="pt-3">
              <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
                {s.org && org ? (
                  <>
                    <OrgLogo name={org.name.en} src={logo(s.org)} size="xs"
                      icon={org.kind === "company" ? "building" : org.kind === "college" ? "landmark" : "shieldCheck"} />
                    <span className="min-w-0">
                      <span className="block truncate">{org.name[lang]}</span>
                      {"parent" in org && <span className="block truncate text-xs font-normal text-ink-muted">{org.parent[lang]}</span>}
                    </span>
                  </>
                ) : s.stage && (
                  <><Icon name={STAGE_ICONS[s.stage]} className="h-4 w-4 text-primary" />{t(`demo.stage.${s.stage}`)}</>
                )}
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {s.accounts.map((a) => {
                  const role = t(`demo.role.${a.role}`);
                  const detail = a.role === "student" ? a.note?.[lang] : role;
                  return (
                    <button key={a.email} type="button" disabled={disabled} onClick={() => onPick(a)} title={a.email}
                      aria-label={`${a.name[lang]} – ${role} – ${org ? org.name[lang] : DEMO_ORGS[a.org].name[lang]} – ${a.email}`}
                      className="group flex min-h-14 items-center gap-3 rounded-ctl border border-line bg-white p-2.5 text-start transition-colors hover:border-primary-300 hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-60">
                      <Avatar name={a.name.en} size="sm" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-ink">{a.name[lang]}</span>
                        {detail && <span className="block truncate text-xs text-ink">{detail}</span>}
                        {a.role !== "student" && a.note && <span className="block truncate text-xs text-ink-muted">{a.note[lang]}</span>}
                        <span className="block truncate text-xs text-ink-muted" dir="ltr">{a.email}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function Login() {
  const { t } = useTranslation();
  const { login, me } = useAuth();
  const online = useOnline();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const action = useMutation({
    mutationFn: (creds: { email: string; password: string }) => login(creds.email.trim(), creds.password),
    onSuccess: (user) => navigate(landing(user), { replace: true }),
  });

  if (me && !action.isPending) return <Navigate to={landing(me)} replace />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    action.mutate({ email, password });
  };

  /** CR-13: fill in a demo account and sign in with one click. */
  const quick = (account: { email: string; password: string }) => {
    setEmail(account.email);
    setPassword(account.password);
    action.mutate(account);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-card border border-line bg-white p-6 shadow-lift sm:p-8">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">{t("login.title")}</h1>
        <p className="mt-1.5 text-sm text-ink-muted">{t("login.subtitle")}</p>
        <form onSubmit={submit} className="mt-6 flex flex-col gap-4" noValidate>
          {params.get("expired") && <Notice tone="warning">{t("login.expired")}</Notice>}
          {!online && <Notice tone="warning">{t("offline.sign_in")}</Notice>}
          <ErrorBox error={action.error} />
          <Input label={t("field.email")} type="email" autoComplete="username" required value={email}
            onChange={(e) => setEmail(e.target.value)} dir="ltr" placeholder="name@example.com" />
          <div className="relative">
            <Input label={t("field.password")} type={shown ? "text" : "password"} autoComplete="current-password" required
              value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" className="pe-12" />
            <button type="button" onClick={() => setShown((s) => !s)} aria-pressed={shown}
              aria-label={t(shown ? "login.hide_password" : "login.show_password")}
              className="absolute bottom-0 end-0 inline-flex h-11 w-11 items-center justify-center text-ink-muted hover:text-primary">
              <Icon name={shown ? "eyeOff" : "eye"} className="h-5 w-5" />
            </button>
          </div>
          <div className="-mt-1 flex justify-end">
            <Link to="/forgot" className="text-sm font-semibold">{t("login.forgot")}</Link>
          </div>
          <Button type="submit" size="lg" busy={action.isPending} className="w-full">{t("login.submit")}</Button>
        </form>
        <p className="mt-6 border-t border-line pt-5 text-center text-sm text-ink-muted">
          {t("login.new_here")}{" "}
          <Link to="/register" className="font-semibold">{t("login.register")}</Link>
        </p>
      </div>
      {DEMO.length > 0 && <DemoSignIn accounts={DEMO} disabled={action.isPending || !online} onPick={quick} />}
    </div>
  );
}
