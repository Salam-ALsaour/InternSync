import { describe, expect, it } from "vitest";
import { DEMO_ACCOUNTS, DEMO_PASSWORD, HOSTED_PASSWORDS, demoAccounts } from "./demo";

describe("quick demo sign-in (CR-13)", () => {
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
    // no hosted password is known for the Platform Admin, so no button that would fail
    expect(list.some((a) => a.email === "admin@internsync.example")).toBe(false);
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
