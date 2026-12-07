import { describe, expect, it } from "vitest";
import { DEMO_ACCOUNTS, DEMO_PASSWORD, demoAccounts } from "./demo";

describe("quick demo sign-in (CR-13)", () => {
  it("is offered in development with the shared demo password", () => {
    const list = demoAccounts({ DEV: true });
    expect(list).toHaveLength(DEMO_ACCOUNTS.length);
    expect(list.every((a) => a.password === DEMO_PASSWORD)).toBe(true);
  });

  it("is hidden in a production build unless switched on", () => {
    expect(demoAccounts({ DEV: false })).toEqual([]);
    expect(demoAccounts({ DEV: false, VITE_DEMO_LOGIN: "0" })).toEqual([]);
  });

  it("uses the hosted demo's own passwords when given", () => {
    const list = demoAccounts({ DEV: false, VITE_DEMO_LOGIN: "1",
      VITE_DEMO_PASSWORDS: JSON.stringify({ "s1@iau.edu.sa": "Other-pass-1" }) });
    expect(list.find((a) => a.email === "s1@iau.edu.sa")?.password).toBe("Other-pass-1");
    expect(list.find((a) => a.email === "s2@iau.edu.sa")?.password).toBe(DEMO_PASSWORD);
  });

  it("ignores passwords that are not valid JSON", () => {
    const list = demoAccounts({ DEV: false, VITE_DEMO_LOGIN: "1", VITE_DEMO_PASSWORDS: "{not json" });
    expect(list.every((a) => a.password === DEMO_PASSWORD)).toBe(true);
  });
});
