/** The frames of the app (Design 8.2, refreshed by CR-15). Signed in: a sidebar with each role's menu and icons, a
 *  top bar with the organization, the bell, the language, and the user; on phones and tablets the menu slides in
 *  from the side behind a button. Signed out: the public site (landing page, certificate check) and the sign-in
 *  frame (login, registration, links from emails). */
import { type QueryClient, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { api, demoClock, unwrap } from "../api/client";
import { useAuth, useMe } from "../lib/auth";
import { formatDateTime, nameOf } from "../lib/format";
import { NEVER_SAVED } from "../lib/offline";
import { useOnline } from "../lib/online";
import { Icon, type IconName, MENU_ICONS } from "./icons";
import { Avatar, OrgLogo, PictureInput } from "./media";
import { Dialog } from "./ui";

export interface MenuItem {
  to: string;
  key: string;
  end?: boolean;
}

/** Each role's menu (FR-AUT-01); the Company Admin also gets the company profile and the team (CR-15). */
export function menuFor(role: string, isCompanyAdmin: boolean, verified: boolean): MenuItem[] {
  const own = verified ? [] : [{ to: "/verification", key: "verification" }];
  switch (role) {
    case "student":
      return [{ to: "/student", key: "home", end: true }, { to: "/student/profile", key: "profile" },
        { to: "/student/vacancies", key: "vacancies" }, { to: "/student/applications", key: "applications" },
        { to: "/student/reports", key: "reports" }, { to: "/student/feedback", key: "feedback" }, ...own];
    case "company_supervisor":
      return [{ to: "/company", key: "home", end: true }, { to: "/company/vacancies", key: "company_vacancies" },
        { to: "/company/trainees", key: "trainees" },
        ...(isCompanyAdmin ? [{ to: "/company/profile", key: "company_profile" }, { to: "/company/team", key: "team" }] : []),
        ...own];
    case "academic_supervisor":
      return [{ to: "/academic", key: "home", end: true }, { to: "/academic/students", key: "my_students" },
        { to: "/academic/similarity", key: "similarity" }, { to: "/academic/grades", key: "grades" }];
    case "coordinator":
      return [{ to: "/coordinator", key: "home", end: true }, { to: "/coordinator/students", key: "students" },
        { to: "/coordinator/supervisors", key: "supervisors" }, { to: "/coordinator/cycles", key: "cycles" },
        { to: "/coordinator/placements", key: "placements" }, { to: "/coordinator/grades", key: "grades" },
        { to: "/coordinator/escalations", key: "escalations" }, { to: "/coordinator/exports", key: "exports" },
        { to: "/coordinator/certificates", key: "certificates" },
        { to: "/coordinator/audit", key: "audit" }, ...own];
    case "platform_admin":
      return [{ to: "/platform", key: "home", end: true }, { to: "/platform/verifications", key: "verifications" },
        { to: "/platform/organizations", key: "organizations" }, { to: "/platform/catalog", key: "catalog" },
        { to: "/platform/audit", key: "audit" }];
    default:
      return [];
  }
}

export function menuIcon(key: string): IconName {
  return MENU_ICONS[key] ?? "dashboard";
}

/** The InternSync mark: two arrows closing a circle, for students, universities, and companies in sync. */
export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  const id = `brand-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 40 40" className={`shrink-0 ${className}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3E66AB" />
          <stop offset="1" stopColor="#0E7C70" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#${id})`} />
      <path d="M11.5 21.5a8.5 8.5 0 0 1 14.6-6.4M28.5 18.5a8.5 8.5 0 0 1-14.6 6.4" fill="none" stroke="#fff"
        strokeWidth="2.8" strokeLinecap="round" />
      <path d="M27 9.8v5.6h-5.6M13 30.2v-5.6h5.6" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round"
        strokeLinejoin="round" />
    </svg>
  );
}

export function Brand({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark />
      <span dir="ltr" className={`text-xl font-bold tracking-tight ${light ? "text-white" : "text-primary"}`}>
        Intern<span className={light ? "text-[#7FD6CB]" : "text-accent"}>Sync</span>
      </span>
    </span>
  );
}

export function LanguageSwitch({ className = "", light = false }: { className?: string; light?: boolean }) {
  const { t, i18n } = useTranslation();
  const { setLanguage } = useAuth();
  const next = i18n.language === "ar" ? "en" : "ar";
  const look = light ? "border-white/25 text-white hover:bg-white/10" : "border-line bg-white text-primary hover:bg-primary-50";
  return (
    <button type="button" onClick={() => void setLanguage(next)} lang={next}
      className={`inline-flex min-h-11 items-center gap-2 rounded-ctl border px-3 text-sm font-semibold transition-colors ${look} ${className}`}>
      <Icon name="globe" className="hidden h-[1.125rem] w-[1.125rem] sm:block" />
      {t("common.switch_language")}
    </button>
  );
}

function DemoClock() {
  const { t } = useTranslation();
  const [state, setState] = useState<{ now: string; offset_hours: number } | null>(null);
  useEffect(() => {
    void demoClock().then(setState);
  }, []);
  if (!state) return null;
  const move = async (hours: number) => setState(await demoClock(hours));
  return (
    <div className="mb-3 rounded-ctl border border-white/10 bg-white/[0.06] p-3 text-xs text-white/80">
      <p className="flex items-center gap-1.5 font-semibold"><Icon name="clock" className="h-4 w-4" />{t("dev.clock")}</p>
      <p dir="ltr" className="mt-1 text-start">{formatDateTime(state.now)} (+{state.offset_hours}h)</p>
      <div className="mt-2 flex gap-2">
        <button type="button" className="rounded-md bg-white/15 px-2 py-1 text-white hover:bg-white/25" onClick={() => void move(24)}>{t("dev.plus_day")}</button>
        <button type="button" className="rounded-md bg-white/15 px-2 py-1 text-white hover:bg-white/25" onClick={() => void move(24 * 7)}>{t("dev.plus_week")}</button>
      </div>
    </div>
  );
}

/** The bell with the unread count (FR-NOT-01), refreshed every minute. */
function Bell() {
  const { t } = useTranslation();
  const unread = useQuery({ queryKey: ["notifications", "unread"], refetchInterval: 60_000, queryFn: () =>
    unwrap(api.GET("/api/v1/notifications", { params: { query: { unread_only: true, page_size: 1 } } })) });
  const count = unread.data?.unread_count ?? 0;
  return (
    <Link to="/notifications" aria-label={t("notifications.title_n", { n: count })}
      className="relative inline-flex h-11 w-11 items-center justify-center rounded-ctl border border-line bg-white text-primary transition-colors hover:bg-primary-50">
      <Icon name="bell" className="h-5 w-5" />
      {count > 0 && (
        <span className="absolute -top-1.5 -end-1.5 min-w-[1.25rem] rounded-full bg-[#A61B1B] px-1 text-center text-xs font-bold leading-5 text-white ring-2 ring-white" dir="ltr">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

/** What the page shows offline: the time of its saved copy, and whether a part of it was never saved (CR-10). The
 *  snapshot is a string, so the subscription re-renders only when it changes. */
function savedState(client: QueryClient): string {
  let oldest = 0;
  let missing = false;
  for (const q of client.getQueryCache().getAll()) {
    if (q.getObserversCount() === 0 || NEVER_SAVED.has(String(q.queryKey[0]))) continue;
    if (q.state.data === undefined) missing = true;
    else if (!oldest || q.state.dataUpdatedAt < oldest) oldest = q.state.dataUpdatedAt;
  }
  return `${oldest}|${missing}`;
}

function useSavedState(): { at: number; missing: boolean } {
  const client = useQueryClient();
  const snapshot = useSyncExternalStore((cb) => client.getQueryCache().subscribe(cb), () => savedState(client));
  const [at, missing] = snapshot.split("|");
  return { at: Number(at), missing: missing === "true" };
}

/** Shown while the browser is offline (FR-PWA-03, CR-10); action buttons are disabled at the same time. */
function OfflineBanner() {
  const { t } = useTranslation();
  const online = useOnline();
  const { at, missing } = useSavedState();
  if (online) return null;
  return (
    <div role="status" className="flex gap-3 border-b border-[#F2D9A6] bg-[#FFF1D6] px-4 py-2.5 text-sm text-[#8A4B00] sm:px-6 lg:px-10">
      <Icon name="wifiOff" className="mt-0.5 h-5 w-5" />
      <div>
        <p className="font-semibold">{t("offline.banner")}</p>
        {at > 0 && <p>{t("offline.saved_copy")} · <span dir="ltr">{formatDateTime(new Date(at).toISOString())}</span></p>}
        {missing && <p>{t("offline.not_saved")}</p>}
      </div>
    </div>
  );
}

/** A link for keyboard users to jump over the menu. */
function SkipLink() {
  const { t } = useTranslation();
  return (
    <a href="#content"
      className="sr-only z-50 rounded-ctl bg-white px-4 py-2 font-semibold text-primary shadow-lift focus:not-sr-only focus:fixed focus:start-3 focus:top-3">
      {t("common.skip")}
    </a>
  );
}

export function AppLayout() {
  const { t, i18n } = useTranslation();
  const me = useMe();
  const { logout, refresh } = useAuth();
  const queryClient = useQueryClient();
  const [photoOpen, setPhotoOpen] = useState(false);
  const verified = !["pending", "rejected"].includes(me.verification_status);
  const items = menuFor(me.role, me.is_company_admin, verified);
  const org = me.organization;
  const university = i18n.language === "en" ? org.university_en : org.university_ar;
  const college = i18n.language === "en" ? org.college_en : org.college_ar;
  const orgName = org.company ?? college ?? university ?? t("portal.platform_admin");
  const orgDetail = org.company ? t(`portal.${me.role}`) : college && university ? university : t(`portal.${me.role}`);
  const name = nameOf(me, i18n.language);
  // On phones and tablets the menu is folded behind a button, so every page opens on its content.
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  return (
    <div className="min-h-screen bg-ground lg:flex">
      <SkipLink />
      {menuOpen && <div className="fixed inset-0 z-30 bg-primary-900/50 backdrop-blur-[2px] lg:hidden" aria-hidden="true"
        onClick={() => setMenuOpen(false)} />}
      <aside id="main-menu"
        className={`${menuOpen ? "flex animate-rise" : "hidden"} fixed inset-y-0 start-0 z-40 w-72 max-w-[86vw] flex-col bg-primary-900 text-white shadow-lift lg:sticky lg:top-0 lg:z-auto lg:flex lg:h-screen lg:w-[17.5rem] lg:max-w-none lg:shrink-0 lg:animate-none lg:shadow-none`}>
        <div className="flex items-center justify-between gap-3 px-5 pb-4 pt-5">
          <Link to={items[0]?.to ?? "/"} className="no-underline" aria-label="InternSync">
            <Brand light />
          </Link>
          <button type="button" onClick={() => setMenuOpen(false)} aria-label={t("common.close")}
            className="inline-flex h-11 w-11 items-center justify-center rounded-ctl text-white/80 hover:bg-white/10 lg:hidden">
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>
        <div className="mx-4 mb-4 flex items-center gap-3 rounded-card border border-white/10 bg-white/[0.06] p-3">
          <OrgLogo name={orgName} src={org.logo_url} size="sm" icon={org.company ? "building" : org.university_id ? "landmark" : "shieldCheck"} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{orgName}</p>
            <p className="truncate text-xs text-white/70">{orgDetail}</p>
          </div>
        </div>
        <nav className="thin-scroll flex flex-1 flex-col gap-1 overflow-y-auto px-3 pb-4" aria-label={t("common.menu")}>
          {items.map((it) => (
            <NavLink key={it.to} to={it.to} end={it.end}
              className={({ isActive }) => `group relative flex min-h-11 items-center gap-3 rounded-ctl px-3 text-sm font-medium no-underline transition-colors ${isActive ? "bg-white/[0.12] text-white" : "text-white/75 hover:bg-white/[0.06] hover:text-white"}`}>
              {({ isActive }) => (
                <>
                  {isActive && <span aria-hidden="true" className="absolute inset-y-2 start-0 w-1 rounded-full bg-[#7FD6CB]" />}
                  <Icon name={menuIcon(it.key)} className={`h-5 w-5 ${isActive ? "text-[#7FD6CB]" : "text-white/70 group-hover:text-white"}`} />
                  <span className="truncate">{t(`menu.${it.key}`)}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 p-4">
          {import.meta.env.DEV && <DemoClock />}
          <div className="flex items-center gap-3">
            {/* every user sets their own photo here; the student also on the profile page (CR-15) */}
            <button type="button" aria-label={t("picture.my_photo")} title={t("picture.my_photo")}
              onClick={() => { setMenuOpen(false); setPhotoOpen(true); }}
              className="relative shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              <Avatar name={name} src={me.photo_url} size="sm" />
              <span aria-hidden="true" className="absolute -bottom-1 -end-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-primary shadow ring-2 ring-primary-900">
                <Icon name="pencil" className="h-3 w-3" />
              </span>
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{name}</p>
              <p className="truncate text-xs text-white/70" dir="ltr">{me.email}</p>
            </div>
          </div>
          <button type="button" onClick={() => void logout()}
            className="mt-3 flex min-h-11 w-full items-center gap-3 rounded-ctl px-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white">
            <Icon name="logout" className="h-5 w-5 rtl:rotate-180" />
            {t("common.logout")}
          </button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
            <div className="flex min-w-0 items-center gap-2">
              <button type="button" aria-expanded={menuOpen} aria-controls="main-menu" aria-label={t("common.menu")}
                onClick={() => setMenuOpen((o) => !o)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-ctl border border-line bg-white text-primary hover:bg-primary-50 lg:hidden">
                <Icon name="menu" className="h-5 w-5" />
              </button>
              <Link to={items[0]?.to ?? "/"} className="no-underline lg:hidden" aria-label="InternSync">
                <span className="hidden sm:inline-flex"><Brand /></span>
                <span className="sm:hidden"><BrandMark /></span>
              </Link>
              <div className="hidden min-w-0 items-center gap-3 lg:flex">
                <OrgLogo name={orgName} src={org.logo_url} size="sm" icon={org.company ? "building" : org.university_id ? "landmark" : "shieldCheck"} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{orgName}</p>
                  <p className="truncate text-xs text-ink-muted">{t(`portal.${me.role}`)}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Bell />
              <LanguageSwitch />
              <div className="hidden items-center gap-3 border-s border-line ps-3 md:flex">
                <Avatar name={name} src={me.photo_url} size="sm" />
                <div className="hidden min-w-0 xl:block">
                  <p className="max-w-[12rem] truncate text-sm font-semibold text-ink">{name}</p>
                  <p className="text-xs text-ink-muted">{me.is_company_admin ? t("team.company_admin") : t(`role.${me.role}`)}</p>
                </div>
              </div>
            </div>
          </div>
        </header>
        <OfflineBanner />
        <main id="content" tabIndex={-1} className="mx-auto w-full max-w-page flex-1 px-4 py-6 outline-none sm:px-6 lg:px-10 lg:py-8">
          <Outlet />
        </main>
      </div>
      <Dialog open={photoOpen} title={t("picture.my_photo")} onClose={() => setPhotoOpen(false)}>
        <PictureInput label={t("picture.photo")} hint={t("picture.my_photo_hint")} path="/api/v1/me/photo"
          current={me.photo_url} render={<Avatar name={name} src={me.photo_url} size="xl" />}
          onSaved={() => {
            void refresh();
            void queryClient.invalidateQueries({ queryKey: ["profile"] });
          }} />
      </Dialog>
    </div>
  );
}

/** The sign-in frame: the form on one side and, on wide screens, a picture of what InternSync does on the other. */
export function AuthLayout() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-ground lg:grid lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <AuthPanel />
      <div className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <Link to="/" className="no-underline lg:invisible" aria-label="InternSync"><Brand /></Link>
          <div className="flex items-center gap-2">
            <Link to="/" className="hidden min-h-11 items-center gap-1.5 rounded-ctl px-3 text-sm font-semibold text-primary no-underline hover:bg-primary-50 sm:inline-flex">
              <Icon name="home" className="h-4 w-4" />{t("site.home")}
            </Link>
            <LanguageSwitch />
          </div>
        </header>
        <main id="content" className="flex flex-1 justify-center px-4 pb-10 pt-2 sm:px-8 lg:items-center lg:pt-0">
          <div className="w-full max-w-xl animate-rise">
            <Outlet />
          </div>
        </main>
        <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 px-4 pb-6 text-xs text-ink-muted">
          <span>© 2026 InternSync</span>
          <Link to="/verify" className="text-ink-muted hover:text-primary">{t("site.verify")}</Link>
        </footer>
      </div>
    </div>
  );
}

/** Wide screens only: the brand, a short promise, and a sample of the platform drawn as cards. */
function AuthPanel() {
  const { t } = useTranslation();
  const showcase = useShowcase();
  const logos = (showcase.data?.companies ?? []).filter((c) => c.logo_url).slice(0, 6);
  return (
    <aside className="relative hidden overflow-hidden bg-primary-900 text-white lg:flex lg:min-h-screen lg:flex-col lg:justify-between lg:p-12 xl:p-16">
      <div aria-hidden="true" className="pointer-events-none absolute -end-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-[#2E4D84] opacity-60 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -start-24 h-[26rem] w-[26rem] rounded-full bg-[#0E7C70] opacity-40 blur-3xl" />
      <Link to="/" className="relative no-underline" aria-label="InternSync"><Brand light /></Link>
      <div className="relative my-10 max-w-xl">
        <h2 className="text-3xl font-bold leading-tight xl:text-4xl">{t("auth.headline")}</h2>
        <p className="mt-4 text-base leading-relaxed text-white/80">{t("auth.subline")}</p>
        <div className="mt-10 grid max-w-md gap-4">
          <div className="flex animate-float items-center gap-4 rounded-card bg-white p-4 text-ink shadow-glow">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-strong">
              <Icon name="briefcase" className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{t("auth.sample_title")}</p>
              <p className="truncate text-xs text-ink-muted">{t("auth.sample_company")}</p>
            </div>
            <span className="rounded-full bg-[#E3F3E7] px-2.5 py-1 text-xs font-bold text-[#1E6B34]" dir="ltr">92%</span>
          </div>
          <div className="ms-10 flex items-center gap-3 rounded-card bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur">
            <Icon name="checkCircle" className="h-6 w-6 text-[#7FD6CB]" />
            <p className="text-sm text-white/90">{t("auth.sample_accepted")}</p>
          </div>
        </div>
      </div>
      <div className="relative">
        {logos.length > 0 && (
          <>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/70">{t("auth.partners")}</p>
            <div className="flex flex-wrap gap-3">
              {logos.map((c) => <OrgLogo key={c.id} name={c.name} src={c.logo_url} size="md" className="!border-white/20" />)}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

/** The public figures, latest vacancies, companies, and universities (no sign-in). */
export function useShowcase() {
  return useQuery({ queryKey: ["showcase"], staleTime: 5 * 60_000, retry: 1,
    queryFn: () => unwrap(api.GET("/api/v1/public/showcase")) });
}

const SITE_LINKS: [string, string][] = [
  ["#opportunities", "site.nav_opportunities"], ["#how", "site.nav_how"], ["#companies", "site.nav_companies"],
  ["#universities", "site.nav_universities"],
];

/** The public site: header with the sections of the landing page, and a footer. */
export function SiteLayout() {
  const { t } = useTranslation();
  const { me } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const anchor = (hash: string) => (pathname === "/" ? hash : `/${hash}`);
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SkipLink />
      <header className="sticky top-0 z-30 border-b border-line/70 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
        <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-4 px-4 sm:px-6 lg:h-[4.5rem] lg:px-10">
          <Link to="/" className="no-underline" aria-label="InternSync"><Brand /></Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label={t("site.sections")}>
            {SITE_LINKS.map(([hash, key]) => (
              <a key={hash} href={anchor(hash)} className="rounded-ctl px-3 py-2 text-sm font-semibold text-ink-muted no-underline transition-colors hover:bg-ground hover:text-primary">
                {t(key)}
              </a>
            ))}
            <Link to="/verify" className="rounded-ctl px-3 py-2 text-sm font-semibold text-ink-muted no-underline transition-colors hover:bg-ground hover:text-primary">
              {t("site.verify")}
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <LanguageSwitch className="hidden sm:inline-flex" />
            {me ? (
              <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-ctl bg-primary px-4 text-sm font-semibold text-white no-underline shadow-sm hover:bg-primary-active">
                {t("site.my_portal")}<Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="hidden min-h-11 items-center rounded-ctl px-4 text-sm font-semibold text-primary no-underline hover:bg-primary-50 sm:inline-flex">
                  {t("site.sign_in")}
                </Link>
                <Link to="/register" className="inline-flex min-h-11 items-center rounded-ctl bg-primary px-4 text-sm font-semibold text-white no-underline shadow-sm hover:bg-primary-active">
                  {t("site.join")}
                </Link>
              </>
            )}
            <button type="button" aria-expanded={open} aria-controls="site-menu" aria-label={t("site.sections")}
              onClick={() => setOpen((o) => !o)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-ctl border border-line text-primary hover:bg-primary-50 lg:hidden">
              <Icon name={open ? "x" : "menu"} className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div id="site-menu" className={`${open ? "block" : "hidden"} border-t border-line bg-white px-4 pb-4 pt-2 sm:px-6 lg:hidden`}>
          <nav className="flex flex-col" aria-label={t("site.sections")}>
            {SITE_LINKS.map(([hash, key]) => (
              <a key={hash} href={anchor(hash)} onClick={() => setOpen(false)}
                className="flex min-h-11 items-center rounded-ctl px-3 text-sm font-semibold text-ink no-underline hover:bg-ground">
                {t(key)}
              </a>
            ))}
            <Link to="/verify" className="flex min-h-11 items-center rounded-ctl px-3 text-sm font-semibold text-ink no-underline hover:bg-ground">
              {t("site.verify")}
            </Link>
            {!me && (
              <Link to="/login" className="flex min-h-11 items-center rounded-ctl px-3 text-sm font-semibold text-primary no-underline hover:bg-ground sm:hidden">
                {t("site.sign_in")}
              </Link>
            )}
          </nav>
          <LanguageSwitch className="mt-2 sm:hidden" />
        </div>
      </header>
      <main id="content" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}

function SiteFooter() {
  const { t } = useTranslation();
  return (
    <footer className="bg-primary-900 text-white">
      <div className="mx-auto grid max-w-page gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-10">
        <div className="max-w-sm">
          <Brand light />
          <p className="mt-4 text-sm leading-relaxed text-white/75">{t("site.footer_about")}</p>
        </div>
        <div>
          <p className="mb-3 text-sm font-bold">{t("site.footer_platform")}</p>
          <ul className="flex flex-col gap-2 text-sm">
            <li><a href="/#opportunities" className="text-white/75 no-underline hover:text-white">{t("site.nav_opportunities")}</a></li>
            <li><a href="/#how" className="text-white/75 no-underline hover:text-white">{t("site.nav_how")}</a></li>
            <li><Link to="/verify" className="text-white/75 no-underline hover:text-white">{t("site.verify")}</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-bold">{t("site.footer_accounts")}</p>
          <ul className="flex flex-col gap-2 text-sm">
            <li><Link to="/login" className="text-white/75 no-underline hover:text-white">{t("site.sign_in")}</Link></li>
            <li><Link to="/register" className="text-white/75 no-underline hover:text-white">{t("site.join")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-page px-4 py-5 text-xs text-white/70 sm:px-6 lg:px-10">{t("site.footer_note")}</p>
      </div>
    </footer>
  );
}
