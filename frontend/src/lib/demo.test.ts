import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DEMO_ACCOUNTS, DEMO_ORGS, DEMO_PASSWORD, demoAccounts, groupOf, sections } from "./demo";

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

describe("quick demo sign-in (CR-13, CR-18, CR-19)", () => {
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

  it("is not in a production build, such as the hosted site (CR-19)", () => {
    expect(demoAccounts({ DEV: false })).toEqual([]);
    expect(demoAccounts({})).toEqual([]);
  });

  it("puts no hosted password in the web app (CR-19)", () => {
    const source = readFileSync(join(__dirname, "demo.ts"), "utf8");
    expect(source).not.toMatch(/HOSTED_PASSWORDS|VITE_DEMO_PASSWORDS/);
    // the only password in the file is the local demo password
    expect([...source.matchAll(/"([^"\s]*-pass[^"\s]*|[A-Za-z0-9]{12,16})"/g)].map((m) => m[1])).toEqual([DEMO_PASSWORD]);
  });
});
