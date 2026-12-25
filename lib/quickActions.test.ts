import { describe, expect, it } from "vitest";
import { quickActionsFor, rolesFor } from "./quickActions";

const NONE = { isInstitution: false, isAdmin: false, hasFundedGrants: false };

describe("rolesFor", () => {
  it("treats a wallet with no other role as a sponsor", () => {
    expect(rolesFor(NONE)).toEqual(["sponsor"]);
  });

  it("does not call an institution or admin a sponsor unless it has funded a grant", () => {
    expect(rolesFor({ ...NONE, isInstitution: true })).toEqual(["institution"]);
    expect(rolesFor({ ...NONE, isAdmin: true })).toEqual(["admin"]);
    expect(rolesFor({ ...NONE, isAdmin: true, hasFundedGrants: true })).toEqual([
      "sponsor",
      "admin",
    ]);
  });
});

describe("quickActionsFor", () => {
  const ids = (...args: Parameters<typeof quickActionsFor>) =>
    quickActionsFor(...args).map((a) => a.id);

  it("offers each role its own action plus the permissionless sweep", () => {
    expect(ids(["sponsor"])).toEqual(["create-grant", "sweep"]);
    expect(ids(["institution"])).toEqual(["attest-term", "sweep"]);
    expect(ids(["admin"])).toEqual(["sweep", "view-disputes"]);
  });

  it("combines the actions of a wallet holding several roles", () => {
    expect(ids(["sponsor", "institution", "admin"])).toEqual([
      "create-grant",
      "attest-term",
      "sweep",
      "view-disputes",
    ]);
  });

  it("offers only the sweep while roles are unknown", () => {
    expect(ids([])).toEqual(["sweep"]);
  });
});
