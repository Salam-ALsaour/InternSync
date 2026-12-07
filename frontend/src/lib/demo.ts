/** Quick demo sign-in (CR-13): one button per demo account on the login page.
 *
 *  Shown in development, where every demo account of `python -m app.seed --demo` has the password
 *  DEMO_PASSWORD. A production build shows it only when built with VITE_DEMO_LOGIN=1; the passwords of a
 *  hosted demo then come from VITE_DEMO_PASSWORDS (a JSON object of email to password, kept in the server's
 *  deploy/.env and never committed). Anyone who opens the login page can then use these accounts, so a
 *  hosted demo turns it off again after the demonstration. */

export const DEMO_PASSWORD = "Demo-2026-pass";

export type DemoAccount = {
  email: string;
  /** Translation key of the button's label (under `demo.account`). */
  label: string;
};

/** The demo accounts of the README, in the order of the demonstration script. */
export const DEMO_ACCOUNTS: DemoAccount[] = [
  { email: "admin@internsync.example", label: "platform_admin" },
  { email: "coordinator@iau.edu.sa", label: "coordinator" },
  { email: "f.alharbi@iau.edu.sa", label: "academic_supervisor" },
  { email: "sara@nakheel.example", label: "company_admin" },
  { email: "omar@nakheel.example", label: "company_supervisor" },
  { email: "s1@iau.edu.sa", label: "student_placed" },
  { email: "s2@iau.edu.sa", label: "student_accepted" },
  { email: "s3@iau.edu.sa", label: "student_new" },
  { email: "s0@iau.edu.sa", label: "student_former" },
  { email: "s10@iau.edu.sa", label: "student_summer" },
];

type Env = { DEV?: boolean; VITE_DEMO_LOGIN?: string; VITE_DEMO_PASSWORDS?: string };

function passwords(raw: string | undefined): Record<string, string> {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

/** The accounts to offer, each with its password; empty when quick sign-in is off. */
export function demoAccounts(env: Env = import.meta.env): (DemoAccount & { password: string })[] {
  if (!env.DEV && env.VITE_DEMO_LOGIN !== "1") return [];
  const known = passwords(env.VITE_DEMO_PASSWORDS);
  return DEMO_ACCOUNTS.map((a) => ({ ...a, password: known[a.email] ?? DEMO_PASSWORD }));
}
