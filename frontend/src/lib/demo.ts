/** Quick demo sign-in (CR-13, CR-18): every demo account on the login page, grouped by who the person is.
 *
 *  In development every demo account of `python -m app.seed --demo` has the password DEMO_PASSWORD. The hosted
 *  site (https://internsync.tech) has the same accounts with their own passwords, listed in HOSTED_PASSWORDS and in
 *  the README: this is a course project with synthetic data only, so the owner made them public (CR-13). A
 *  production build shows the card unless it is built with VITE_DEMO_LOGIN=0, and offers only the accounts whose
 *  password it knows. VITE_DEMO_PASSWORDS (a JSON object of email to password) overrides HOSTED_PASSWORDS, for a
 *  server whose passwords were changed or whose showcase Company Admins were given one. */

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

export type Text = { en: string; ar: string };
export type DemoRole = "platform_admin" | "coordinator" | "academic_supervisor" | "company_admin"
  | "company_supervisor" | "student";
/** Where a demo student is in the training journey (the order of the student list). */
export type DemoStage = "placed" | "accepted" | "applied" | "new" | "former";
export type DemoGroup = "students" | "companies" | "university" | "platform";

export type DemoOrg = { kind: "platform" | "college" | "company"; name: Text; parent?: Text };

/** The organizations of the demo data: the platform, the one college with a coordinator, and every company. */
export const DEMO_ORGS = {
  internsync: { kind: "platform", name: { en: "InternSync platform", ar: "منصة InternSync" } },
  ccsit: { kind: "college",
    name: { en: "College of Computer Science and Information Technology", ar: "كلية علوم الحاسب وتقنية المعلومات" },
    parent: { en: "Imam Abdulrahman Bin Faisal University", ar: "جامعة الإمام عبدالرحمن بن فيصل" } },
  nakheel: { kind: "company", name: { en: "Nakheel Digital Solutions", ar: "Nakheel Digital Solutions" } },
  gulf: { kind: "company", name: { en: "Gulf Logistics", ar: "Gulf Logistics" } },
  qimam: { kind: "company", name: { en: "Qimam Cloud Systems", ar: "Qimam Cloud Systems" } },
  bayan: { kind: "company", name: { en: "Bayan Analytics", ar: "Bayan Analytics" } },
  aman: { kind: "company", name: { en: "Aman Cyber Defense", ar: "Aman Cyber Defense" } },
  sawt: { kind: "company", name: { en: "Sawt Telecom Labs", ar: "Sawt Telecom Labs" } },
  wahat: { kind: "company", name: { en: "Wahat Energy Services", ar: "Wahat Energy Services" } },
  shifa: { kind: "company", name: { en: "Shifa Health Systems", ar: "Shifa Health Systems" } },
  sanabel: { kind: "company", name: { en: "Sanabel Finance", ar: "Sanabel Finance" } },
  mizan: { kind: "company", name: { en: "Mizan Consulting Partners", ar: "Mizan Consulting Partners" } },
} satisfies Record<string, DemoOrg>;

export type DemoOrgKey = keyof typeof DEMO_ORGS;

export type DemoAccount = {
  email: string;
  name: Text;
  role: DemoRole;
  /** The organization the person belongs to: the platform, the college, or the company. */
  org: DemoOrgKey;
  /** Students only: where the student is in the journey. */
  stage?: DemoStage;
  /** A short line on what this account shows in the demonstration. */
  note?: Text;
};

const SUMMER = { en: "Summer 2025", ar: "صيف 2025" };
const summer = (company: string, extra?: Text): Text => ({
  en: `${SUMMER.en} · ${company}${extra ? ` · ${extra.en}` : ""}`,
  ar: `${SUMMER.ar} · ${company}${extra ? ` · ${extra.ar}` : ""}`,
});

/** Every account of `python -m app.seed --demo` (seed.py and seed_data/showcase.json). */
export const DEMO_ACCOUNTS: DemoAccount[] = [
  // ---------------------------------------------------------------- platform
  { email: "admin@internsync.example", role: "platform_admin", org: "internsync",
    name: { en: "Platform Admin", ar: "مشرف المنصة" },
    note: { en: "Verifies coordinators and companies", ar: "يوثّق المنسقين والجهات" } },
  // ---------------------------------------------------------------- university and college
  { email: "coordinator@iau.edu.sa", role: "coordinator", org: "ccsit",
    name: { en: "Dr. Huda Al-Qahtani", ar: "د. هدى القحطاني" },
    note: { en: "Verifies the college's students and confirms placements", ar: "توثّق طلاب الكلية وتعتمد توزيعهم" } },
  { email: "f.alharbi@iau.edu.sa", role: "academic_supervisor", org: "ccsit",
    name: { en: "Dr. Faisal Al-Harbi", ar: "د. فيصل الحربي" },
    note: { en: "Supervises the placed students", ar: "يشرف على الطلاب الموزّعين" } },
  { email: "n.aldossary@iau.edu.sa", role: "academic_supervisor", org: "ccsit",
    name: { en: "Dr. Noura Al-Dossary", ar: "د. نورة الدوسري" } },
  // ---------------------------------------------------------------- companies
  { email: "sara@nakheel.example", role: "company_admin", org: "nakheel",
    name: { en: "Sara Al-Zahrani", ar: "سارة الزهراني" } },
  { email: "omar@nakheel.example", role: "company_supervisor", org: "nakheel",
    name: { en: "Omar Al-Otaibi", ar: "عمر العتيبي" } },
  { email: "majed@gulf-logistics.example", role: "company_admin", org: "gulf",
    name: { en: "Majed Al-Rashid", ar: "ماجد الراشد" } },
  { email: "rana@qimam.example", role: "company_admin", org: "qimam", name: { en: "Rana Al-Subaie", ar: "رنا السبيعي" } },
  { email: "abdulaziz@bayan.example", role: "company_admin", org: "bayan",
    name: { en: "Abdulaziz Al-Harthi", ar: "عبدالعزيز الحارثي" } },
  { email: "bandar@aman-cyber.example", role: "company_admin", org: "aman",
    name: { en: "Bandar Al-Malki", ar: "بندر المالكي" } },
  { email: "lujain@sawt.example", role: "company_admin", org: "sawt", name: { en: "Lujain Al-Saeed", ar: "لجين السعيد" } },
  { email: "yazeed@wahat-energy.example", role: "company_admin", org: "wahat",
    name: { en: "Yazeed Al-Hajri", ar: "يزيد الهاجري" } },
  { email: "maha@shifa-health.example", role: "company_admin", org: "shifa",
    name: { en: "Maha Al-Juhani", ar: "مها الجهني" } },
  { email: "faris@sanabel.example", role: "company_admin", org: "sanabel",
    name: { en: "Faris Al-Sulami", ar: "فارس السلمي" } },
  { email: "abeer@mizan.example", role: "company_admin", org: "mizan",
    name: { en: "Abeer Al-Mansour", ar: "عبير المنصور" } },
  // ---------------------------------------------------------------- students, in the order of the journey
  { email: "s1@iau.edu.sa", role: "student", org: "ccsit", stage: "placed",
    name: { en: "Abdullah Al-Shehri", ar: "عبدالله الشهري" },
    note: { en: "Nakheel · Software Developer", ar: "Nakheel · Software Developer" } },
  { email: "s2@iau.edu.sa", role: "student", org: "ccsit", stage: "accepted",
    name: { en: "Reem Al-Mutairi", ar: "ريم المطيري" },
    note: { en: "Accepted by Nakheel", ar: "قبلتها Nakheel" } },
  { email: "s4@iau.edu.sa", role: "student", org: "ccsit", stage: "applied",
    name: { en: "Noura Al-Shammari", ar: "نورة الشمري" }, note: { en: "Bayan Analytics", ar: "Bayan Analytics" } },
  { email: "s5@iau.edu.sa", role: "student", org: "ccsit", stage: "applied",
    name: { en: "Faisal Al-Mutairi", ar: "فيصل المطيري" }, note: { en: "Nakheel, Qimam", ar: "Nakheel، Qimam" } },
  { email: "s6@iau.edu.sa", role: "student", org: "ccsit", stage: "applied",
    name: { en: "Shahad Al-Dossary", ar: "شهد الدوسري" }, note: { en: "Nakheel, Bayan", ar: "Nakheel، Bayan" } },
  { email: "s7@iau.edu.sa", role: "student", org: "ccsit", stage: "applied",
    name: { en: "Ali Al-Zahrani", ar: "علي الزهراني" }, note: { en: "Nakheel, Sawt", ar: "Nakheel، Sawt" } },
  { email: "s8@iau.edu.sa", role: "student", org: "ccsit", stage: "applied",
    name: { en: "Hind Al-Otaibi", ar: "هند العتيبي" }, note: { en: "Shifa, Nakheel", ar: "Shifa، Nakheel" } },
  { email: "s3@iau.edu.sa", role: "student", org: "ccsit", stage: "new",
    name: { en: "Khalid Al-Ghamdi", ar: "خالد الغامدي" } },
  { email: "s11@iau.edu.sa", role: "student", org: "ccsit", stage: "former",
    name: { en: "Lama Al-Harbi", ar: "لمى الحربي" },
    note: summer("Nakheel", { en: "certificate issued", ar: "صدرت شهادتها" }) },
  { email: "s10@iau.edu.sa", role: "student", org: "ccsit", stage: "former",
    name: { en: "Fahad Al-Dosari", ar: "فهد الدوسري" },
    note: summer("Nakheel", { en: "company not evaluated yet", ar: "لم يقيّم الجهة بعد" }) },
  { email: "s12@iau.edu.sa", role: "student", org: "ccsit", stage: "former",
    name: { en: "Majed Al-Shammari", ar: "ماجد الشمري" }, note: summer("Nakheel") },
  { email: "s13@iau.edu.sa", role: "student", org: "ccsit", stage: "former",
    name: { en: "Nouf Al-Qahtani", ar: "نوف القحطاني" }, note: summer("Nakheel") },
  { email: "s14@iau.edu.sa", role: "student", org: "ccsit", stage: "former",
    name: { en: "Turki Al-Anazi", ar: "تركي العنزي" }, note: summer("Nakheel") },
  { email: "s15@iau.edu.sa", role: "student", org: "ccsit", stage: "former",
    name: { en: "Hessa Al-Mutairi", ar: "حصة المطيري" }, note: summer("Gulf Logistics") },
  { email: "s16@iau.edu.sa", role: "student", org: "ccsit", stage: "former",
    name: { en: "Saud Al-Zahrani", ar: "سعود الزهراني" }, note: summer("Gulf Logistics") },
  { email: "s17@iau.edu.sa", role: "student", org: "ccsit", stage: "former",
    name: { en: "Amal Al-Ghamdi", ar: "أمل الغامدي" }, note: summer("Gulf Logistics") },
  { email: "s0@iau.edu.sa", role: "student", org: "ccsit", stage: "former",
    name: { en: "Yousef Al-Qahtani", ar: "يوسف القحطاني" },
    note: { en: "Co-op Spring 2026 · Nakheel", ar: "تعاوني ربيع 2026 · Nakheel" } },
];

export const DEMO_GROUPS: DemoGroup[] = ["students", "companies", "university", "platform"];
export const DEMO_STAGES: DemoStage[] = ["placed", "accepted", "applied", "new", "former"];

export function groupOf(a: DemoAccount): DemoGroup {
  if (a.role === "student") return "students";
  if (a.role === "company_admin" || a.role === "company_supervisor") return "companies";
  if (a.role === "platform_admin") return "platform";
  return "university";
}

/** The accounts of one group, in sections: by stage for students, otherwise by organization (list order kept). */
export function sections<T extends DemoAccount>(accounts: T[], group: DemoGroup):
  { key: string; stage?: DemoStage; org?: DemoOrgKey; accounts: T[] }[] {
  const mine = accounts.filter((a) => groupOf(a) === group);
  if (group === "students") {
    return DEMO_STAGES.map((stage) => ({ key: stage, stage, accounts: mine.filter((a) => a.stage === stage) }))
      .filter((s) => s.accounts.length > 0);
  }
  const orgs = [...new Set(mine.map((a) => a.org))];
  return orgs.map((org) => ({ key: org, org, accounts: mine.filter((a) => a.org === org) }));
}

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
