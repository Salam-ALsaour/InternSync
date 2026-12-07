/** Shared building blocks following the design system (Design 8.2, refreshed by CR-15): cards 16 px, controls
 *  10 px, chips rounded, touch targets of 44 px or more, status shown as text plus colour, and sizes in rem so they
 *  grow with the screen. Tables become cards on phones. */
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link, type LinkProps } from "react-router-dom";
import { ApiError } from "../api/client";
import { useOnline } from "../lib/online";
import { Icon, type IconName } from "./icons";

type Tone = "primary" | "secondary" | "danger" | "ghost" | "accent";
type Size = "sm" | "md" | "lg";

const BUTTON: Record<Tone, string> = {
  primary: "bg-primary text-white shadow-sm hover:bg-primary-active disabled:bg-ink-muted",
  accent: "bg-accent text-white shadow-sm hover:bg-accent-strong disabled:bg-ink-muted",
  secondary: "bg-white text-primary border border-line shadow-sm hover:border-primary-300 hover:bg-primary-50 disabled:text-ink-muted",
  danger: "bg-white text-[#A61B1B] border border-[#E9B8B8] hover:bg-[#FCE8E8] disabled:text-ink-muted",
  ghost: "text-primary hover:bg-primary-50 disabled:text-ink-muted",
};

const SIZE: Record<Size, string> = {
  sm: "min-h-11 px-3 text-sm",
  md: "min-h-11 px-4 text-sm",
  lg: "min-h-12 px-6 text-base",
};

const ICON_SIZE: Record<Size, string> = { sm: "h-4 w-4", md: "h-[1.125rem] w-[1.125rem]", lg: "h-5 w-5" };

function buttonClass(tone: Tone, size: Size, className: string) {
  return `inline-flex items-center justify-center gap-2 rounded-ctl font-semibold no-underline transition-colors duration-150 disabled:cursor-not-allowed ${SIZE[size]} ${BUTTON[tone]} ${className}`;
}

/** Action buttons are disabled while the browser is offline, so nothing is submitted offline (FR-PWA-03);
 *  `offlineOk` keeps buttons that only change the screen. */
export function Button({
  tone = "primary",
  size = "md",
  icon,
  busy,
  offlineOk,
  className = "",
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone; size?: Size; icon?: IconName; busy?: boolean;
  offlineOk?: boolean }) {
  const online = useOnline();
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || busy || (!online && !offlineOk)}
      className={buttonClass(tone, size, className)}
    >
      {busy ? <span className={`${ICON_SIZE[size]} animate-spin rounded-full border-2 border-current border-t-transparent`} />
        : icon && <Icon name={icon} className={ICON_SIZE[size]} />}
      {children}
    </button>
  );
}

/** A link that looks like a button (a page to open, not an action). */
export function ButtonLink({ tone = "primary", size = "md", icon, className = "", children, ...rest }:
  LinkProps & { tone?: Tone; size?: Size; icon?: IconName }) {
  return (
    <Link {...rest} className={buttonClass(tone, size, className)}>
      {icon && <Icon name={icon} className={ICON_SIZE[size]} />}
      {children}
    </Link>
  );
}

/** A square tile holding an icon, used by headers, cards, and empty states. */
export function IconTile({ name, tone = "primary", className = "h-11 w-11" }: { name: IconName;
  tone?: "primary" | "accent" | "warning" | "danger" | "neutral" | "purple"; className?: string }) {
  const tones = {
    primary: "bg-primary-50 text-primary",
    accent: "bg-accent-soft text-accent-strong",
    warning: "bg-[#FFF1D6] text-[#8A4B00]",
    danger: "bg-[#FCE8E8] text-[#A61B1B]",
    neutral: "bg-ground text-ink-muted",
    purple: "bg-[#F1EAFB] text-[#6B3FA0]",
  };
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-ctl ${tones[tone]} ${className}`}>
      <Icon name={name} className="h-1/2 w-1/2" />
    </span>
  );
}

export function Card({ title, subtitle, icon, actions, children, className = "", bodyClassName = "" }: {
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: IconName;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={`rounded-card border border-line bg-white p-5 shadow-card sm:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          {title && (
            <div className="flex min-w-0 items-center gap-3">
              {icon && <IconTile name={icon} className="h-10 w-10" />}
              <div className="min-w-0">
                <h2 className="text-lg font-bold leading-snug text-ink">{title}</h2>
                {subtitle && <p className="mt-0.5 text-sm text-ink-muted">{subtitle}</p>}
              </div>
            </div>
          )}
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, subtitle, actions, icon, media, back }: { title: ReactNode; subtitle?: ReactNode;
  actions?: ReactNode; icon?: IconName; media?: ReactNode; back?: { to: string; label: ReactNode } }) {
  return (
    <div className="mb-6 sm:mb-8">
      {back && (
        <Link to={back.to} className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary no-underline hover:underline">
          <Icon name="arrowLeft" className="h-4 w-4 rtl:rotate-180" />{back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          {media ?? (icon && <IconTile name={icon} className="hidden h-12 w-12 sm:inline-flex" />)}
          <div className="min-w-0">
            <h1 className="text-2xl font-bold leading-tight text-ink sm:text-[1.75rem]">{title}</h1>
            {subtitle && <p className="mt-1 max-w-3xl text-sm text-ink-muted sm:text-base">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}

/** A figure with its label and icon, optionally a link to the page behind it. */
export function StatCard({ label, value, icon, to, hint, tone = "primary", highlight = false }: {
  label: ReactNode; value: ReactNode; icon: IconName; to?: string; hint?: ReactNode;
  tone?: "primary" | "accent" | "warning" | "danger" | "neutral" | "purple"; highlight?: boolean;
}) {
  const body = (
    <div className={`group flex h-full items-start gap-4 rounded-card border bg-white p-5 shadow-card transition duration-150 ${to ? "hover:-translate-y-0.5 hover:shadow-lift" : ""} ${highlight ? "border-primary-200" : "border-line"}`}>
      <IconTile name={icon} tone={tone} className="h-12 w-12" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink-muted">{label}</p>
        <p className={`mt-1 text-3xl font-bold tabular-nums ${highlight ? "text-primary" : "text-ink"}`} dir="ltr">{value}</p>
        {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
      </div>
      {to && <Icon name="chevronRight" className="mt-1 h-5 w-5 text-ink-muted transition group-hover:text-primary rtl:rotate-180" />}
    </div>
  );
  return to ? <Link to={to} className="block h-full no-underline">{body}</Link> : body;
}

const INPUT = "min-h-11 w-full rounded-ctl border border-line bg-white px-3.5 text-sm text-ink shadow-sm transition-colors placeholder:text-ink-muted/80 hover:border-primary-300 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 disabled:bg-ground";

export function Field({ label, error, hint, children }: { label: ReactNode; error?: string; hint?: ReactNode;
  children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">{label}</label>
      {children(id)}
      {hint && !error && <p className="text-xs text-ink-muted">{hint}</p>}
      {error && <p className="text-xs font-medium text-[#A61B1B]" role="alert">{error}</p>}
    </div>
  );
}

export function Input({ label, error, hint, className = "", ...rest }: React.InputHTMLAttributes<HTMLInputElement> & {
  label: ReactNode; error?: string; hint?: ReactNode }) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(id) => <input id={id} {...rest} className={`${INPUT} ${rest.type === "file" ? "py-2" : ""} ${error ? "border-[#D97A7A]" : ""} ${className}`} />}
    </Field>
  );
}

export function TextArea({ label, error, hint, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: ReactNode; error?: string; hint?: ReactNode }) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(id) => <textarea id={id} rows={4} {...rest} className={`${INPUT} py-2.5 leading-relaxed`} />}
    </Field>
  );
}

export function Select({ label, error, hint, options, placeholder, ...rest }:
  React.SelectHTMLAttributes<HTMLSelectElement> & { label: ReactNode; error?: string; hint?: ReactNode;
    options: { value: string; label: string }[]; placeholder?: string }) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(id) => (
        <select id={id} {...rest} className={`${INPUT} cursor-pointer`}>
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )}
    </Field>
  );
}

export function Checkbox({ label, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-ink">
      <input type="checkbox" {...rest} className="h-[1.125rem] w-[1.125rem] rounded accent-[#1F3864]" />
      {label}
    </label>
  );
}

const CHIP: Record<string, string> = {
  neutral: "text-[#4A5363] bg-[#EEF1F5]",
  info: "text-[#1F4E9A] bg-[#E6EEFB]",
  success: "text-[#1E6B34] bg-[#E3F3E7]",
  warning: "text-[#8A4B00] bg-[#FFF1D6]",
  danger: "text-[#A61B1B] bg-[#FCE8E8]",
  purple: "text-[#6B3FA0] bg-[#F1EAFB]",
  accent: "text-[#0A5F56] bg-[#E3F4F1]",
};

const STATUS_TONE: Record<string, keyof typeof CHIP> = {
  draft: "neutral", pending: "warning", not_required: "neutral", open: "success", closed: "neutral",
  submitted: "info", published: "success", active: "success", accepted: "success", approved: "success",
  verified: "success", placed: "success", completed: "success", revision_requested: "purple", late: "warning",
  missing: "danger", closed_missing: "danger", rejected: "danger", declined: "danger", withdrawn: "neutral",
  cancelled: "danger", placement_cancelled: "danger", suspended: "danger", inactive: "neutral",
  flagged: "danger", clear: "success", valid: "success", revoked: "danger",
};

/** A status chip: the translated label and its colour, never colour alone. */
export function StatusChip({ status, label }: { status: string; label?: string }) {
  const { t } = useTranslation();
  const tone = CHIP[STATUS_TONE[status] ?? "neutral"];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {label ?? t(`status.${status}`)}
    </span>
  );
}

export function Chip({ children, tone = "neutral", icon }: { children: ReactNode; tone?: keyof typeof CHIP; icon?: IconName }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${CHIP[tone]}`}>
      {icon && <Icon name={icon} className="h-3.5 w-3.5" />}
      {children}
    </span>
  );
}

/** Every AI result sits in a panel labelled Advisory (SRS 4.1, Design 8.3). */
export function Advisory({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="rounded-card border border-[#F3D3B5] bg-advisory-bg p-4 text-advisory-fg sm:p-5">
      <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
        <Icon name="sparkles" className="h-4 w-4" />{t("common.advisory")}
      </p>
      {children}
    </div>
  );
}

export function ErrorBox({ error }: { error: unknown }) {
  const { t } = useTranslation();
  if (!error) return null;
  const message = error instanceof ApiError ? error.detail : t("common.unexpected_error");
  const fields = error instanceof ApiError ? error.errors.filter((e) => e.message) : [];
  return (
    <div role="alert" className="flex gap-3 rounded-ctl border border-[#E9B8B8] bg-[#FCE8E8] p-3.5 text-sm text-[#A61B1B]">
      <Icon name="alert" className="mt-0.5 h-5 w-5" />
      <div>
        <p>{message}</p>
        {fields.length > 0 && (
          <ul className="mt-1 list-disc ps-5">
            {fields.map((f) => <li key={f.field + f.code}>{f.message}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}

const NOTICE = {
  info: ["border-[#C7D6F2] bg-[#E6EEFB] text-[#1F4E9A]", "info"],
  success: ["border-[#BFE0C8] bg-[#E3F3E7] text-[#1E6B34]", "checkCircle"],
  warning: ["border-[#F2D9A6] bg-[#FFF1D6] text-[#8A4B00]", "alert"],
} as const;

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "success" | "warning" }) {
  const [cls, icon] = NOTICE[tone];
  return (
    <div className={`flex gap-3 rounded-ctl border p-3.5 text-sm ${cls}`}>
      <Icon name={icon} className="mt-0.5 h-5 w-5" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** Where the text of a form is (CR-10): kept on this device, being saved, or in conflict with a newer draft. */
export function DraftNotice({ status, onKeepMine, onKeepSaved }: { status: string; onKeepMine: () => void;
  onKeepSaved: () => void }) {
  const { t } = useTranslation();
  if (status === "device") return <Notice>{t("draft.on_device")}</Notice>;
  if (status === "saving") return <Notice>{t("draft.saving")}</Notice>;
  if (status !== "conflict") return null;
  return (
    <Notice tone="warning">
      <p>{t("draft.conflict")}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button onClick={onKeepMine}>{t("draft.keep_mine")}</Button>
        <Button tone="secondary" offlineOk onClick={onKeepSaved}>{t("draft.keep_saved")}</Button>
      </div>
    </Notice>
  );
}

/** Grey shapes in the place of content that is loading. */
export function Skeleton({ className = "h-4 w-full" }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton ${className}`} />;
}

export function Loading() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-3 py-6" aria-live="polite">
      <p className="sr-only">{t("common.loading")}</p>
      <div className="flex items-center gap-3 text-sm text-ink-muted" aria-hidden="true">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-300 border-t-primary" />
        {t("common.loading")}
      </div>
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}

export function Empty({ children, icon = "inbox", action }: { children?: ReactNode; icon?: IconName; action?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-white/60 px-6 py-10 text-center">
      <IconTile name={icon} tone="neutral" className="h-14 w-14 rounded-full" />
      <p className="max-w-md text-sm text-ink-muted">{children ?? t("common.empty")}</p>
      {action}
    </div>
  );
}

/** Each cell gets its column name, which phones show next to the value (the table becomes a list of cards). */
function labelCells(table: HTMLTableElement) {
  const names = Array.from(table.tHead?.rows[0]?.cells ?? []).map((th) => th.textContent?.trim() ?? "");
  for (const body of Array.from(table.tBodies)) {
    for (const row of Array.from(body.rows)) {
      let column = 0;
      for (const cell of Array.from(row.cells)) {
        const label = cell.colSpan > 1 ? "" : names[column] ?? "";
        if (cell.getAttribute("data-label") !== label) cell.setAttribute("data-label", label);
        column += cell.colSpan;
      }
    }
  }
}

export function Table({ head, children }: { head: ReactNode[]; children: ReactNode }) {
  const ref = useRef<HTMLTableElement>(null);
  useLayoutEffect(() => {
    if (ref.current) labelCells(ref.current);
  });
  useEffect(() => {
    const table = ref.current;
    if (!table || typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(() => labelCells(table));
    observer.observe(table, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
  return (
    <div className="thin-scroll -mx-1 overflow-x-auto px-1 sm:mx-0 sm:px-0">
      <table ref={ref} className="stack-table w-full border-collapse text-sm sm:min-w-[35rem]">
        <thead>
          <tr className="border-b border-line text-start text-ink-muted">
            {head.map((h, i) => <th key={i} className="whitespace-nowrap px-3 pb-3 pt-1 text-start text-xs font-semibold uppercase tracking-wide">{h}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <td className={`px-3 py-3.5 align-middle ${className}`}>{children}</td>;
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void;
  items: { value: T; label: ReactNode; icon?: IconName }[] }) {
  return (
    <div role="tablist" className="thin-scroll mb-5 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-line">
      {items.map((it) => (
        <button key={it.value} type="button" role="tab" aria-selected={value === it.value}
          onClick={() => onChange(it.value)}
          className={`-mb-px inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-4 text-sm font-semibold transition-colors ${value === it.value ? "border-primary text-primary" : "border-transparent text-ink-muted hover:border-line hover:text-ink"}`}>
          {it.icon && <Icon name={it.icon} className="h-4 w-4" />}
          {it.label}
        </button>
      ))}
    </div>
  );
}

/** A small dialog for actions that need a reason (reject, cancel, close-missing, move a deadline). Escape closes it. */
export function Dialog({ open, title, children, onClose }: { open: boolean; title: ReactNode; children: ReactNode;
  onClose: () => void }) {
  const { t } = useTranslation();
  const titleId = useId();
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const first = box.current?.querySelector<HTMLElement>("input, textarea, select, button:not([data-close])");
    (first ?? box.current)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      before?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-primary-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={onClose}>
      <div ref={box} tabIndex={-1}
        className="max-h-[90vh] w-full max-w-lg animate-rise overflow-y-auto rounded-t-card bg-white p-5 shadow-lift outline-none sm:rounded-card sm:p-6"
        onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-lg font-bold">{title}</h2>
          <button type="button" data-close onClick={onClose} aria-label={t("common.close")}
            className="-me-2 -mt-1 inline-flex h-11 w-11 items-center justify-center rounded-ctl text-ink-muted hover:bg-ground hover:text-ink">
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function DefList({ items }: { items: [ReactNode, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
      {items.map(([k, v], i) => (
        <div key={i} className="min-w-0">
          <dt className="text-xs font-medium text-ink-muted">{k}</dt>
          <dd className="mt-0.5 break-words text-sm font-semibold text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
