/** Login (wireframe `Login`, FR-AUT-01). */
import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Card, ErrorBox, Input, Notice } from "../../components/ui";
import { landing, useAuth } from "../../lib/auth";
import { demoAccounts } from "../../lib/demo";
import { useOnline } from "../../lib/online";

const DEMO = demoAccounts();

export default function Login() {
  const { t } = useTranslation();
  const { login, me } = useAuth();
  const online = useOnline();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    <div className="flex flex-col gap-4">
    <Card title={t("login.title")}>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        {params.get("expired") && <Notice tone="warning">{t("login.expired")}</Notice>}
        {!online && <Notice tone="warning">{t("offline.sign_in")}</Notice>}
        <ErrorBox error={action.error} />
        <Input label={t("field.email")} type="email" autoComplete="username" required value={email}
          onChange={(e) => setEmail(e.target.value)} dir="ltr" />
        <Input label={t("field.password")} type="password" autoComplete="current-password" required value={password}
          onChange={(e) => setPassword(e.target.value)} dir="ltr" />
        <Button type="submit" busy={action.isPending} className="min-h-[48px]">{t("login.submit")}</Button>
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <Link to="/forgot">{t("login.forgot")}</Link>
          <Link to="/register">{t("login.register")}</Link>
        </div>
      </form>
    </Card>
    {DEMO.length > 0 && (
      <Card title={t("demo.title")}>
        <p className="mb-3 text-sm text-ink-muted">{t("demo.hint")}</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" data-testid="demo-login">
          {DEMO.map((a) => (
            <Button key={a.email} tone="secondary" disabled={action.isPending} onClick={() => quick(a)}
              className="flex-col !items-start py-2 text-start" title={a.email}
              aria-label={`${t(`demo.account.${a.label}`)} – ${a.email}`}>
              <span>{t(`demo.account.${a.label}`)}</span>
              <span className="text-xs font-normal opacity-70" dir="ltr">{a.email}</span>
            </Button>
          ))}
        </div>
      </Card>
    )}
    </div>
  );
}
