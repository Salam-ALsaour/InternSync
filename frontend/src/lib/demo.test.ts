import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DEMO_ACCOUNTS, DEMO_ORGS, DEMO_PASSWORD, HOSTED_PASSWORDS, demoAccounts, groupOf, sections } from "./demo";

const BACKEND = join(__dirname, "..", "..", "..", "backend", "app");

/** Every account the demo seed creates: `_user(...)` and the SUMMER list in seed.py, and the showcase people. */
function seededEmails(): Set<string> {
  const seed = readFileSync(join(BACKEND, "seed.py"), "utf8");
  const emails = new Set([...seed.matchAll(/"([a-z0-9.]+@[a-z0-9.-]+\.(?:example|edu\.sa))"/g)].map((m) => m[1]));
  const showcase = JSON.parse(readFileSync(join(BACKEND, "seed_data", "showcase.json"), "utf8")) as {
    companies: { admin?: { email: string } }[]; students: { email: string }[] };
  for (const c of showcase.companies) if (c.admin) emails.add(c.admin.email);
  for (const s of showcase.students) emails.add(s.email);
  return emails;
}

describe("quick demo sign-in (CR-13, CR-18)", () => {
  it("lists every account of the demo seed, and only those", () => {
    const listed = DEMO_ACCOUNTS.map((a) => a.email);
    expect(new Set(listed).size).toBe(listed.length);
    expect([...seededEmails()].filter((e) => !listed.includes(e)).sort()).toEqual([]);
    expect(listed.filter((e) => !seededEmails().has(e)).sort()).toEqual([]);
  });

  it("gives every company of the demo data its Company Admin", () => {
    const companies = Object.entries(DEMO_ORGS).filter(([, o]) => o.kind === "company").map(([k]) => k);
    for (const org of companies) {
      expect(DEMO_ACCOUNTS.some((a) => a.org === org && a.role === "company_admin")).toBe(true);
    }
  });

  it("groups the accounts: students by stage, everyone else by organization", () => {
    const students = sections(DEMO_ACCOUNTS, "students");
    expect(students.map((s) => s.stage)).toEqual(["placed", "accepted", "applied", "new", "former"]);
    expect(students.flatMap((s) => s.accounts).every((a) => a.role === "student")).toBe(true);
    const companies = sections(DEMO_ACCOUNTS, "companies");
    expect(companies[0].org).toBe("nakheel");
    expect(companies[0].accounts.map((a) => a.role)).toEqual(["company_admin", "company_supervisor"]);
    expect(sections(DEMO_ACCOUNTS, "university").map((s) => s.org)).toEqual(["ccsit"]);
    expect(DEMO_ACCOUNTS.filter((a) => groupOf(a) === "platform").map((a) => a.email)).toEqual(["admin@internsync.example"]);
  });

  it("is offered in development with the shared demo password", () => {
    const list = demoAccounts({ DEV: true });
    expect(list).toHaveLength(DEMO_ACCOUNTS.length);
    expect(list.every((a) => a.password === DEMO_PASSWORD)).toBe(true);
  });

  it("is on in a production build, with the hosted passwords, for the accounts it knows", () => {
    const list = demoAccounts({ DEV: false });
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((a) => a.password === HOSTED_PASSWORDS[a.email])).toBe(true);
    expect(list.find((a) => a.email === "s1@iau.edu.sa")?.password).toBe(HOSTED_PASSWORDS["s1@iau.edu.sa"]);
    // no hosted password is known for the Platform Admin or the showcase Company Admins, so no button that would fail
    expect(list.some((a) => a.email === "admin@internsync.example")).toBe(false);
    expect(list.some((a) => a.email === "rana@qimam.example")).toBe(false);
  });

  it("can be switched off in a production build", () => {
    expect(demoAccounts({ DEV: false, VITE_DEMO_LOGIN: "0" })).toEqual([]);
  });

  it("takes passwords given at build time over the hosted ones", () => {
    const list = demoAccounts({ DEV: false,
      VITE_DEMO_PASSWORDS: JSON.stringify({ "s1@iau.edu.sa": "Other-pass-1", "admin@internsync.example": "Admin-pass-1" }) });
    expect(list.find((a) => a.email === "s1@iau.edu.sa")?.password).toBe("Other-pass-1");
    expect(list.find((a) => a.email === "admin@internsync.example")?.password).toBe("Admin-pass-1");
    expect(list.find((a) => a.email === "s2@iau.edu.sa")?.password).toBe(HOSTED_PASSWORDS["s2@iau.edu.sa"]);
  });

  it("ignores passwords that are not valid JSON", () => {
    const list = demoAccounts({ DEV: false, VITE_DEMO_PASSWORDS: "{not json" });
    expect(list.every((a) => a.password === HOSTED_PASSWORDS[a.email])).toBe(true);
  });
});
