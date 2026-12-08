import { describe, expect, it } from "vitest";

import { getOwnView, getViewOptions, resolveView, viewKey } from "./roles";

const keys = (options: ReturnType<typeof getViewOptions>) =>
  options.map(viewKey);

describe("view as", () => {
  it("offers only lower roles", () => {
    expect(keys(getViewOptions(getOwnView(true, null), [1]))).toEqual([
      "admin",
      "owner:1",
      "staff:1",
      "customer",
    ]);
    expect(
      keys(getViewOptions(getOwnView(false, { role: "owner", standId: 2 }))),
    ).toEqual(["owner:2", "staff:2", "customer"]);
    expect(
      keys(getViewOptions(getOwnView(false, { role: "staff", standId: 2 }))),
    ).toEqual(["staff:2", "customer"]);
    expect(keys(getViewOptions(getOwnView(false, null)))).toEqual(["customer"]);
  });

  it("ignores a view the person may not use", () => {
    const staff = getViewOptions({ role: "staff", standId: 2 });

    for (const forged of ["admin", "owner:2", "staff:3", "nonsense"]) {
      expect(resolveView(staff, forged)).toEqual({
        role: "staff",
        standId: 2,
      });
    }
    expect(resolveView(staff, "customer")).toEqual({ role: "customer" });
  });
});
