import { describe, expect, it } from "vitest";
import {
  activeRoles,
  assignmentApplies,
  buildRoleMap,
  envRoleMap,
  hasRole,
  meetsLevel,
  parseIdList,
  roleForTelegramId,
  unassignedRoleMessage,
  type RoleAssignment,
} from "../src/roles.ts";

describe("parseIdList", () => {
  it("parses env lists and drops junk", () => {
    expect(parseIdList("1, 2,3")).toEqual([1, 2, 3]);
    expect(parseIdList("7,x,0,-4,8")).toEqual([7, 8]);
    expect(parseIdList(undefined)).toEqual([]);
    expect(parseIdList("")).toEqual([]);
  });
});

describe("buildRoleMap / roleForTelegramId", () => {
  it("first matching rule wins", () => {
    const map = buildRoleMap([
      { role: "admin", ids: [7, "9"] },
      { role: "operations", ids: [8, 9] },
    ]);
    expect(map.get(7)).toBe("admin");
    expect(map.get(8)).toBe("operations");
    expect(map.get(9)).toBe("admin"); // earlier rule kept
    expect(map.get(10)).toBeUndefined();
  });

  it("resolves ids against rules arrays and maps alike", () => {
    const rules = [
      { role: "admin", ids: [7] },
      { role: "executive", ids: [8] },
    ];
    expect(roleForTelegramId(7, rules)).toBe("admin");
    expect(roleForTelegramId(8, buildRoleMap(rules))).toBe("executive");
    expect(roleForTelegramId(9, rules)).toBeNull();
    expect(roleForTelegramId(0, rules)).toBeNull();
    expect(roleForTelegramId(Number.NaN, rules)).toBeNull();
  });
});

describe("envRoleMap", () => {
  it("merges named env keys, earlier mappings winning", () => {
    const env: Record<string, string> = { ADMIN_IDS: "7,9", OPS_IDS: "8,9" };
    const map = envRoleMap(
      (key) => env[key],
      [
        { role: "admin", keys: ["ADMIN_IDS"] },
        { role: "operations", keys: ["OPS_IDS"] },
      ],
    );
    expect(map.get(7)).toBe("admin");
    expect(map.get(8)).toBe("operations");
    expect(map.get(9)).toBe("admin");
    expect(map.get(10)).toBeUndefined();
  });

  it("tolerates missing keys", () => {
    const map = envRoleMap(() => undefined, [{ role: "admin", keys: ["NOPE"] }]);
    expect(map.size).toBe(0);
  });
});

describe("assignments (context + expiry + levels)", () => {
  const NOW = 1_700_000_000;
  const rules = (over: Partial<RoleAssignment> = {}): RoleAssignment => ({
    role: "editor",
    contextType: "course",
    contextId: 1,
    expiresAtSec: NOW + 100,
    ...over,
  });

  it("applies globally-scoped assignments everywhere", () => {
    expect(assignmentApplies(rules({ contextType: undefined }), { type: "course", id: 99 }, NOW)).toBe(true);
    expect(assignmentApplies(rules({ contextType: "global" }), undefined, NOW)).toBe(true);
  });

  it("matches scoped assignments by type and id", () => {
    expect(assignmentApplies(rules(), { type: "course", id: 1 }, NOW)).toBe(true);
    expect(assignmentApplies(rules(), { type: "course", id: 2 }, NOW)).toBe(false);
    expect(assignmentApplies(rules(), { type: "group", id: 1 }, NOW)).toBe(false);
    expect(assignmentApplies(rules({ contextId: undefined }), { type: "course", id: 3 }, NOW)).toBe(true);
    expect(assignmentApplies(rules(), undefined, NOW)).toBe(false);
  });

  it("honours expiry", () => {
    expect(assignmentApplies(rules(), { type: "course", id: 1 }, NOW + 99)).toBe(true);
    expect(assignmentApplies(rules(), { type: "course", id: 1 }, NOW + 100)).toBe(false); // expired at the second
    expect(assignmentApplies(rules({ expiresAtSec: null }), { type: "course", id: 1 }, NOW + 99999)).toBe(true);
  });

  it("activeRoles dedupes and filters", () => {
    const assignments = [
      rules({ role: "editor" }), // contextId 1
      rules({ role: "viewer", contextId: 2 }),
      rules({ role: "editor", expiresAtSec: NOW - 1 }),
    ];
    expect(activeRoles(assignments, { type: "course", id: 1 }, NOW)).toEqual(["editor"]);
    expect(activeRoles(assignments, { type: "course", id: 2 }, NOW)).toEqual(["viewer"]);
  });

  it("hasRole checks membership", () => {
    const assignments = [rules({ role: "admin", contextType: undefined })];
    expect(hasRole(assignments, "admin", undefined, NOW)).toBe(true);
    expect(hasRole(assignments, "viewer", undefined, NOW)).toBe(false);
    expect(hasRole(assignments, "admin", { type: "course", id: 5 }, NOW)).toBe(true);
  });

  it("meetsLevel reads the hierarchy", () => {
    const levels = { admin: 100, editor: 40, viewer: 10 };
    const assignments = [rules({ role: "editor", contextType: undefined })];
    expect(meetsLevel(assignments, 40, levels, undefined, NOW)).toBe(true);
    expect(meetsLevel(assignments, 41, levels, undefined, NOW)).toBe(false);
    expect(meetsLevel(assignments, 100, { ...levels, editor: 100 }, undefined, NOW)).toBe(true);
    expect(meetsLevel(assignments, 1, {}, undefined, NOW)).toBe(false); // unknown role → level 0
  });
});

describe("unassignedRoleMessage", () => {
  it("includes the authentic id and how the user arrived", () => {
    const msg = unassignedRoleMessage({ id: 42, first_name: "Ada", username: "ada" }, "mini-app");
    expect(msg).toContain("ID 42");
    expect(msg).toContain("@ada");
    expect(msg).toContain("mini-app");
    const plain = unassignedRoleMessage({ id: 43 }, "login-widget");
    expect(plain).toContain("ID 43");
    expect(plain).toContain("login-widget");
    expect(plain).not.toContain("@");
  });
});
