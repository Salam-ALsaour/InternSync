/** Quick demo sign-in (CR-13): one button per demo account on the login page.
 *
 *  In development every demo account of `python -m app.seed --demo` has the password DEMO_PASSWORD. The hosted
 *  site (https://internsync.tech) has the same accounts with their own passwords, listed in HOSTED_PASSWORDS and in
 *  the README: this is a course project with synthetic data only, so the owner made them public (CR-13). A
 *  production build shows the card unless it is built with VITE_DEMO_LOGIN=0, and offers only the accounts whose
 *  password it knows. VITE_DEMO_PASSWORDS (a JSON object of email to password) overrides HOSTED_PASSWORDS, for a
 *  server whose passwords were changed. */

export const DEMO_PASSWORD = "Demo-2026-pass";

/** The demo accounts' passwords on https://internsync.tech (public by the owner's decision, CR-13). */
export const HOSTED_PASSWORDS: Record<string, string> = {
  "coordinator@iau.edu.sa": "O3geI2lpH7xrAX",
  "f.alharbi@iau.edu.sa": "otpXqpi6kHeiQX",
  "n.aldossary@iau.edu.sa": "p7JIjnPZQwE8rk",
  "sara@nakheel.example": "S9WXgiTiBd0axw",
  "omar@nakheel.example": "NBJ7CMBF0n3FQu",
  "majed@gulf-logistics.example": "FulI2Y2iTC4iOU",
  "s0@iau.edu.sa": "fvE3tlNhwjGNtM",
  "s1@iau.edu.sa": "Y12lynZxCihsaW",
  "s2@iau.edu.sa": "yvYAct6G2aUSfx",
  "s3@iau.edu.sa": "EkVffZC7p8wWyw",
  "s10@iau.edu.sa": "jnmtrXZSTcH69I",
  "s11@iau.edu.sa": "7MDjWELaJyC3Qf",
  "s12@iau.edu.sa": "dcfojY18uSpSg2",
  "s13@iau.edu.sa": "x81HEcGwRyeL8s",
  "s14@iau.edu.sa": "BjllQie3kRPK0x",
  "s15@iau.edu.sa": "zHHL1QTKDvLjS8",
  "s16@iau.edu.sa": "fmGjEI9dJnkcE5",
  "s17@iau.edu.sa": "fCZPDojIQGJ8LQ",
};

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
  if (env.DEV) return DEMO_ACCOUNTS.map((a) => ({ ...a, password: DEMO_PASSWORD }));
  if (env.VITE_DEMO_LOGIN === "0") return [];
  const known = { ...HOSTED_PASSWORDS, ...passwords(env.VITE_DEMO_PASSWORDS) };
  return DEMO_ACCOUNTS.filter((a) => known[a.email]).map((a) => ({ ...a, password: known[a.email] }));
}
