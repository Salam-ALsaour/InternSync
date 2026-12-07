/** Login (wireframe `Login`, FR-AUT-01), in the sign-in frame of CR-15, with the quick demo sign-in (CR-13). */
import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Icon, type IconName } from "../../components/icons";
import { Button, ErrorBox, Input, Notice } from "../../components/ui";
import { landing, useAuth } from "../../lib/auth";
import { demoAccounts } from "../../lib/demo";
import { useOnline } from "../../lib/online";

const DEMO = demoAccounts();

const DEMO_ICONS: Record<string, IconName> = {
  platform_admin: "shieldCheck", coordinator: "layers", academic_supervisor: "userCheck", company_admin: "building",
  company_supervisor: "briefcase", student_placed: "cap", student_accepted: "checkCircle", student_new: "sparkles",
  student_former: "history", student_summer: "award",
};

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
      {DEMO.length > 0 && (
        <section className="rounded-card border border-line bg-white p-5 shadow-card sm:p-6" aria-labelledby="demo-title">
          <div className="mb-4 flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-ctl bg-accent-soft text-accent-strong">
              <Icon name="zap" className="h-5 w-5" />
            </span>
            <div>
              <h2 id="demo-title" className="text-base font-bold text-ink">{t("demo.title")}</h2>
              <p className="text-sm text-ink-muted">{t("demo.hint")}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" data-testid="demo-login">
            {DEMO.map((a) => (
              <button key={a.email} type="button" disabled={action.isPending || !online} onClick={() => quick(a)}
                title={a.email} aria-label={`${t(`demo.account.${a.label}`)} – ${a.email}`}
                className="group flex min-h-14 items-center gap-3 rounded-ctl border border-line bg-white p-2.5 text-start transition-colors hover:border-primary-300 hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-60">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary group-hover:bg-white">
                  <Icon name={DEMO_ICONS[a.label] ?? "user"} className="h-[1.125rem] w-[1.125rem]" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink">{t(`demo.account.${a.label}`)}</span>
                  <span className="block truncate text-xs text-ink-muted" dir="ltr">{a.email}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
