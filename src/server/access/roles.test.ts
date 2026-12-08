import { describe, expect, it } from "vitest";

import type { View } from "./roles";
import { canViewAs } from "./roles";

const admin: View = { role: "admin" };
const owner: View = { role: "owner", standId: 2 };
const staff: View = { role: "staff", standId: 2 };
const customer: View = { role: "customer" };

describe("view as", () => {
  it("lets an admin view as anyone but an admin", () => {
    for (const target of [owner, staff, customer]) {
      expect(canViewAs(admin, target)).toBe(true);
    }
    expect(canViewAs(admin, admin)).toBe(false);
  });

  it("limits an owner to their own stand's staff", () => {
    expect(canViewAs(owner, staff)).toBe(true);
    for (const target of [
      admin,
      owner,
      customer,
      { role: "staff", standId: 3 } as const,
    ]) {
      expect(canViewAs(owner, target)).toBe(false);
    }
  });

  it("gives staff and customers nobody", () => {
    for (const actor of [staff, customer]) {
      expect(canViewAs(actor, customer)).toBe(false);
    }
  });
});
