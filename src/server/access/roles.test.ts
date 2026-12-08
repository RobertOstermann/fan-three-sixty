import { describe, expect, it } from "vitest";

import type { View } from "./roles";
import { canImpersonate } from "./roles";

const admin: View = { role: "admin" };
const owner: View = { role: "owner", standId: 2 };
const staff: View = { role: "staff", standId: 2 };
const customer: View = { role: "customer" };

describe("impersonation", () => {
  it("lets an admin impersonate anyone but an admin", () => {
    for (const target of [owner, staff, customer]) {
      expect(canImpersonate(admin, target)).toBe(true);
    }
    expect(canImpersonate(admin, admin)).toBe(false);
  });

  it("limits an owner to their own stand's staff", () => {
    expect(canImpersonate(owner, staff)).toBe(true);
    for (const target of [
      admin,
      owner,
      customer,
      { role: "staff", standId: 3 } as const,
    ]) {
      expect(canImpersonate(owner, target)).toBe(false);
    }
  });

  it("gives staff and customers nobody", () => {
    for (const actor of [staff, customer]) {
      expect(canImpersonate(actor, customer)).toBe(false);
    }
  });
});
