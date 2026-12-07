/** Pictures (CR-15): profile photos, company and university logos, and covers. Every picture has a drawn fallback
 *  (initials, a monogram tile, or a coloured banner), so a page looks complete before anyone uploads anything. */
import { useMutation } from "@tanstack/react-query";
import { type ChangeEvent, type ReactNode, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { API_ORIGIN, ApiError, sendDelete, sendForm } from "../api/client";
import { Icon, type IconName } from "./icons";

/** The address of a picture: the API gives a path, which needs the API's origin when the app is hosted apart. */
export function mediaSrc(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  return /^https?:/.test(url) ? url : API_ORIGIN + url;
}

const SIZES = {
  xs: "h-7 w-7 text-[0.65rem]",
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-14 w-14 text-base",
  xl: "h-20 w-20 text-xl",
  "2xl": "h-28 w-28 text-3xl",
  "3xl": "h-32 w-32 text-4xl sm:h-36 sm:w-36",
};
export type PictureSize = keyof typeof SIZES;

// Colours with white text at 4.5:1 or more, picked from the name so a person keeps the same colour everywhere.
const TONES = ["#1F3864", "#0E6E86", "#6D28D9", "#A3195B", "#9A4410", "#0A6B47", "#3B3FB6", "#075985", "#7A2E8E",
  "#8A3B12"];

function hash(text: string): number {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return h;
}

/** Up to two initials, without titles such as "Dr." or "د.". */
export function initials(name: string): string {
  const words = name.replace(/^(dr\.?|د\.)\s*/i, "").replace(/\b(al|ال)-/gi, "").split(/[\s-]+/).filter(Boolean);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map((w) => Array.from(w)[0] ?? "").join("").toUpperCase();
}

export function Avatar({ name, src, size = "md", ring = false, className = "" }: {
  name: string; src?: string | null; size?: PictureSize; ring?: boolean; className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const url = broken ? undefined : mediaSrc(src);
  const frame = `${SIZES[size]} ${ring ? "ring-2 ring-white" : ""} shrink-0 rounded-full ${className}`;
  if (url) {
    return <img src={url} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)}
      className={`${frame} bg-ground object-cover`} />;
  }
  return (
    <span aria-hidden="true" style={{ backgroundColor: TONES[hash(name) % TONES.length] }}
      className={`${frame} inline-flex select-none items-center justify-center font-bold text-white`}>
      {initials(name)}
    </span>
  );
}

/** A company's or a university's logo in a rounded tile; a monogram tile when there is none. */
export function OrgLogo({ name, src, size = "md", icon = "building", className = "" }: {
  name: string; src?: string | null; size?: PictureSize; icon?: IconName; className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const url = broken ? undefined : mediaSrc(src);
  const round = size === "xs" || size === "sm" ? "rounded-lg" : size === "md" || size === "lg" ? "rounded-xl" : "rounded-2xl";
  const frame = `${SIZES[size]} ${round} shrink-0 overflow-hidden ${className}`;
  if (url) {
    return <img src={url} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)}
      className={`${frame} border border-line bg-white object-cover`} />;
  }
  const tone = TONES[hash(name) % TONES.length];
  return (
    <span aria-hidden="true" className={`${frame} inline-flex select-none items-center justify-center font-bold text-white`}
      style={{ background: `linear-gradient(135deg, ${tone}, ${tone}cc)` }}>
      {size === "xs" || size === "sm" ? initials(name).slice(0, 1) : <Icon name={icon} className="h-1/2 w-1/2" />}
    </span>
  );
}

/** A banner: the cover picture, or a soft gradient in the colours of the name. */
export function Cover({ src, name, className = "h-28", children }: {
  src?: string | null; name: string; className?: string; children?: ReactNode;
}) {
  const url = mediaSrc(src);
  const tone = TONES[hash(name) % TONES.length];
  return (
    // the gradient also shows while a picture loads, so a card never flashes white
    <div className={`relative overflow-hidden ${className}`}
      style={{ background: `radial-gradient(120% 140% at 0% 0%, ${tone}40, transparent 60%), linear-gradient(135deg, ${tone}, #0F1C33)` }}>
      {url && <img src={url} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />}
      {!url && (
        <svg className="absolute inset-0 h-full w-full opacity-[0.12]" aria-hidden="true">
          <defs>
            <pattern id={`dots-${hash(name)}`} width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.6" fill="#fff" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#dots-${hash(name)})`} />
        </svg>
      )}
      {children}
    </div>
  );
}

/** Upload or remove one picture: shows the current one, sends the new file, and reports the result. The server
 *  shrinks the picture and removes its metadata. */
export function PictureInput({ label, hint, path, current, onSaved, render, accept = "image/png,image/jpeg,image/webp" }: {
  label: ReactNode;
  hint?: ReactNode;
  /** The API path that takes PUT (a file) and DELETE. */
  path: string;
  current?: string | null;
  onSaved: (value: unknown) => void;
  /** The picture as it is shown (an Avatar, an OrgLogo, or a Cover). */
  render: ReactNode;
  accept?: string;
}) {
  const { t } = useTranslation();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const upload = useMutation({
    mutationFn: (file: File | null) => {
      if (file) {
        const form = new FormData();
        form.append("file", file);
        return sendForm<unknown>("PUT", path, form);
      }
      return sendDelete<unknown>(path);
    },
    onSuccess: onSaved,
  });
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) upload.mutate(file);
  };
  const error = upload.error instanceof ApiError ? upload.error.detail : upload.error ? t("common.unexpected_error") : null;
  return (
    <div className="flex flex-wrap items-center gap-4">
      {render}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">{label}</p>
        {hint && <p className="mt-0.5 text-xs text-ink-muted">{hint}</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          <input ref={input} id={id} type="file" accept={accept} className="sr-only" onChange={pick} />
          <label htmlFor={id} aria-disabled={upload.isPending}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-ctl border border-line bg-white px-4 text-sm font-semibold text-primary hover:bg-ground focus-within:outline focus-within:outline-2">
            {upload.isPending ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              : <Icon name="upload" className="h-4 w-4" />}
            {current ? t("picture.change") : t("picture.upload")}
          </label>
          {current && (
            <button type="button" disabled={upload.isPending} onClick={() => upload.mutate(null)}
              className="inline-flex min-h-11 items-center gap-2 rounded-ctl px-3 text-sm font-semibold text-[#A61B1B] hover:bg-[#FCE8E8] disabled:opacity-60">
              <Icon name="trash" className="h-4 w-4" />{t("picture.remove")}
            </button>
          )}
        </div>
        {upload.isSuccess && <p className="mt-1 text-xs text-[#1E6B34]" role="status">{t("picture.saved")}</p>}
        {error && <p className="mt-1 text-xs text-[#A61B1B]" role="alert">{error}</p>}
      </div>
    </div>
  );
}

/** A person in a list or a table: the photo (or initials), the name, and one line under it. */
export function Person({ name, src, detail, size = "sm", className = "" }: {
  name: string; src?: string | null; detail?: ReactNode; size?: PictureSize; className?: string;
}) {
  return (
    <span className={`flex min-w-0 items-center gap-3 text-start ${className}`}>
      <Avatar name={name} src={src} size={size} />
      <span className="min-w-0">
        <span className="block truncate font-semibold text-ink">{name}</span>
        {detail && <span className="block truncate text-xs font-normal text-ink-muted">{detail}</span>}
      </span>
    </span>
  );
}

/** A company or a university in a list or a table: the logo, the name, and one line under it. */
export function OrgName({ name, src, detail, size = "sm", icon = "building", className = "" }: {
  name: string; src?: string | null; detail?: ReactNode; size?: PictureSize; icon?: IconName; className?: string;
}) {
  return (
    <span className={`flex min-w-0 items-center gap-3 text-start ${className}`}>
      <OrgLogo name={name} src={src} size={size} icon={icon} />
      <span className="min-w-0">
        <span className="block truncate font-semibold text-ink">{name}</span>
        {detail && <span className="block truncate text-xs font-normal text-ink-muted">{detail}</span>}
      </span>
    </span>
  );
}
