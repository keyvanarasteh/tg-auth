import { describe, expect, it } from "vitest";
import {
  BASE_CAPABILITIES, EXTENDED_CAPABILITIES, SUPER_ADMIN_LEVEL,
  unixFlags, hasCapability, permissionJson, requires2FA, isDangerous, effectivePermissions,
  isSuperAdmin, checkPermission, hasPermission, hasAnyPermission, hasAllPermissions,
  contextFromPath, createRouteRegistry, checkRoute,
  signSessionCookie, readSessionCookie, shouldRenewSessionCookie,
  SESSION_COOKIE_DEFAULT_TTL_SECONDS, SESSION_COOKIE_RENEW_AFTER_SECONDS,
  oncePerWindow, MemoryCooldownStore,
  type PermissionDirectory, type PermissionSubject,
} from "../src/index";

// ---------------------------------------------------------------------------
// fixtures: the source platform's directory, trimmed to what the tests need

const directory: PermissionDirectory = {
  permissions: {
    "courses.view": { slug: "courses.view", zone: "courses", capabilities: { read: true } },
    "courses.edit": { slug: "courses.edit", zone: "courses", capabilities: { read: true, write: true, execute: true } },
    "courses.delete": { slug: "courses.delete", zone: "courses", capabilities: { delete: true }, dangerous: true, requires2fa: true },
    "grades.export": { slug: "grades.export", zone: "grades", capabilities: { read: true, export: true } },
    "content.publish": { slug: "content.publish", zone: "content", capabilities: { write: true, publish: true, moderate: true } },
  },
  roles: {
    admin: { name: "Administrator", level: 50, active: true, permissions: ["courses.view", "courses.edit", "grades.export"] },
    editor: { name: "Editor", level: 20, active: true, permissions: ["courses.view", "content.publish"] },
    viewer: { name: "Viewer", level: 10, active: true, permissions: ["courses.view"] },
    inactive: { name: "Archived", level: 90, active: false, permissions: ["courses.delete"] },
    superadmin: { name: "Super Admin", level: 100, active: true, permissions: [] },
  },
};

const NOW = 1_700_000_000;

const subject = (over: Partial<PermissionSubject> = {}): PermissionSubject => ({
  id: 7,
  roles: [],
  permissions: [],
  ...over,
});

// ---------------------------------------------------------------------------
// flags + metadata

describe("capability flags", () => {
  it("rwxd renders - for absent base flags; extended caps exist alongside", () => {
    expect(unixFlags(directory.permissions["courses.edit"]!)).toBe("rwx-");
    expect(unixFlags(directory.permissions["courses.view"]!)).toBe("r---");
    expect(unixFlags(directory.permissions["courses.delete"]!)).toBe("---d");
    expect(BASE_CAPABILITIES).toEqual(["read", "write", "execute", "delete"]);
    expect(EXTENDED_CAPABILITIES).toContain("publish");
  });

  it("hasCapability checks the flag map", () => {
    expect(hasCapability(directory.permissions["grades.export"]!, "export")).toBe(true);
    expect(hasCapability(directory.permissions["grades.export"]!, "write")).toBe(false);
    expect(hasCapability(directory.permissions["courses.view"]!, "moderate")).toBe(false);
  });

  it("permissionJson is the toArray parity shape", () => {
    const json = permissionJson(directory.permissions["courses.delete"]!) as Record<string, any>;
    expect(json).toMatchObject({ zone_slug: "courses", slug: "courses.delete", flags: "---d", is_dangerous: true, requires_2fa: true });
    expect(json.capabilities.delete).toBe(true);
    expect(json.capabilities.read).toBe(false);
  });

  it("dangerous + 2FA metadata are per-slug lookups", () => {
    expect(isDangerous(directory, "courses.delete")).toBe(true);
    expect(requires2FA(directory, "courses.delete")).toBe(true);
    expect(requires2FA(directory, "courses.view")).toBe(false);
    expect(requires2FA(directory, "nope.nope")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// resolution order

describe("permission resolution", () => {
  it("a role grant in scope passes; out of scope does not", () => {
    const u = subject({ roles: [{ role: "admin", context: { type: "course", id: 42 } }] });
    expect(hasPermission(directory, u, "courses.edit", { type: "course", id: 42 }, { nowSec: NOW })).toBe(true);
    expect(hasPermission(directory, u, "courses.edit", { type: "course", id: 43 }, { nowSec: NOW })).toBe(false);
    expect(hasPermission(directory, u, "courses.edit", null, { nowSec: NOW })).toBe(false);
  });

  it("global role assignments apply everywhere; specificity beats global", () => {
    const u = subject({ roles: [{ role: "viewer" }] });
    expect(hasPermission(directory, u, "courses.view", { type: "course", id: 1 }, { nowSec: NOW })).toBe(true);

    // global direct DENY beats the role grant; a course-specific grant then beats that deny
    const denied = subject({
      roles: [{ role: "viewer" }],
      permissions: [{ slug: "courses.view", granted: false }],
    });
    expect(hasPermission(directory, denied, "courses.view", { type: "course", id: 1 }, { nowSec: NOW })).toBe(false);
    const reGranted = subject({
      roles: [{ role: "viewer" }],
      permissions: [
        { slug: "courses.view", granted: false },
        { slug: "courses.view", granted: true, context: { type: "course", id: 1 } },
      ],
    });
    expect(checkPermission(directory, reGranted, "courses.view", { type: "course", id: 1 }, { nowSec: NOW })).toEqual({ ok: true, via: "direct", scope: "context" });
    expect(hasPermission(directory, reGranted, "courses.view", { type: "course", id: 2 }, { nowSec: NOW })).toBe(false);
  });

  it("direct beats role even when the role level is higher", () => {
    const u = subject({
      roles: [{ role: "admin" }],
      permissions: [{ slug: "courses.edit", granted: false }],
    });
    expect(checkPermission(directory, u, "courses.edit", null, { nowSec: NOW })).toEqual({ ok: false, via: "direct", scope: "global" });
  });

  it("the highest role level breaks ties between two global roles", () => {
    // viewer grants view; admin grants view+edit — both match "view" globally, level wins nothing observable here,
    // but the tie-break matters for the scope check: assert the combined result is granted via role
    const u = subject({ roles: [{ role: "viewer" }, { role: "admin" }] });
    expect(checkPermission(directory, u, "courses.view", null, { nowSec: NOW })).toEqual({ ok: true, via: "role", scope: "global" });
    expect(hasPermission(directory, u, "courses.edit", null, { nowSec: NOW })).toBe(true);
  });

  it("expiry on assignments and direct rows is honoured", () => {
    const expiredRole = subject({ roles: [{ role: "admin", expiresAtSec: NOW - 1 }] });
    expect(hasPermission(directory, expiredRole, "courses.edit", null, { nowSec: NOW })).toBe(false);
    const liveRole = subject({ roles: [{ role: "admin", expiresAtSec: NOW + 60 }] });
    expect(hasPermission(directory, liveRole, "courses.edit", null, { nowSec: NOW })).toBe(true);

    const expiredDeny = subject({
      roles: [{ role: "admin" }],
      permissions: [{ slug: "courses.edit", granted: false, expiresAtSec: NOW - 1 }],
    });
    expect(hasPermission(directory, expiredDeny, "courses.edit", null, { nowSec: NOW })).toBe(true);
  });

  it("inactive roles grant nothing — even at super-admin level", () => {
    expect(isSuperAdmin(directory, subject({ roles: [{ role: "inactive" }] }), { nowSec: NOW })).toBe(false);
    expect(hasPermission(directory, subject({ roles: [{ role: "inactive" }] }), "courses.delete", null, { nowSec: NOW })).toBe(false);
  });

  it("super admin bypasses everything (level 100 role or id list)", () => {
    expect(SUPER_ADMIN_LEVEL).toBe(100);
    const s = subject({ roles: [{ role: "superadmin" }] });
    expect(isSuperAdmin(directory, s, { nowSec: NOW })).toBe(true);
    expect(checkPermission(directory, s, "courses.delete", null, { nowSec: NOW })).toEqual({ ok: true, via: "super-admin", scope: null });
    const byId = subject({ id: 3, roles: [] });
    expect(isSuperAdmin(directory, byId, { nowSec: NOW, superAdminIds: ["3"] })).toBe(true);
    expect(hasPermission(directory, byId, "content.publish", null, { nowSec: NOW, superAdminIds: ["3"] })).toBe(true);
  });

  it("unknown context types are rejected (the allowlist guard)", () => {
    const u = subject({ roles: [{ role: "admin", context: { type: "galaxy", id: 1 } }] });
    expect(hasPermission(directory, u, "courses.edit", { type: "galaxy", id: 1 }, { nowSec: NOW })).toBe(false);
  });

  it("combinators: hasAny (OR) and hasAll (AND)", () => {
    const editor = subject({ roles: [{ role: "editor" }] });
    expect(hasAnyPermission(directory, editor, ["courses.delete", "content.publish"], null, { nowSec: NOW })).toBe(true);
    expect(hasAnyPermission(directory, editor, ["courses.delete", "grades.export"], null, { nowSec: NOW })).toBe(false);
    expect(hasAllPermissions(directory, editor, ["courses.view", "content.publish"], null, { nowSec: NOW })).toBe(true);
    expect(hasAllPermissions(directory, editor, ["courses.view", "courses.edit"], null, { nowSec: NOW })).toBe(false);
  });

  it("effectivePermissions lists what the user holds in a context", () => {
    const editor = subject({ roles: [{ role: "editor" }] });
    expect(effectivePermissions(directory, editor, null, { nowSec: NOW })).toEqual(["courses.view", "content.publish"]);
  });
});

// ---------------------------------------------------------------------------
// context extraction + route registry

describe("contextFromPath + route registry", () => {
  it("extracts course/assignment/group contexts from a path", () => {
    expect(contextFromPath("/api/courses/42/lessons")).toEqual({ type: "course", id: 42 });
    expect(contextFromPath("/assignments/7")).toEqual({ type: "assignment", id: 7 });
    expect(contextFromPath("/groups/9")).toEqual({ type: "group", id: 9 });
    expect(contextFromPath("/users/5")).toBeNull();
    expect(contextFromPath("/courses/not-a-number")).toBeNull();
  });

  it("getRequirements finds the first matching method+pattern; isPublic when none", () => {
    const reg = createRouteRegistry();
    reg.register("GET", /^\/api\/courses\/\d+$/, "courses.view");
    reg.register("PUT", /^\/api\/courses\/\d+$/, ["courses.view", "courses.edit"], true);
    reg.register("*", /^\/api\/health$/, "courses.view");

    expect(reg.getRequirements("GET", "/api/courses/42")).toEqual({ permissions: ["courses.view"], requireAll: false });
    expect(reg.getRequirements("PUT", "/api/courses/42")).toEqual({ permissions: ["courses.view", "courses.edit"], requireAll: true });
    expect(reg.getRequirements("GET", "/api/health")).toEqual({ permissions: ["courses.view"], requireAll: false });
    expect(reg.isPublic("GET", "/api/courses/42")).toBe(false);
    expect(reg.isPublic("DELETE", "/api/courses/42")).toBe(true); // no DELETE rule
    expect(reg.getRequirements("POST", "/anything")).toBeNull();
  });
});

describe("checkRoute (the require* middleware as a result gate)", () => {
  const reg = createRouteRegistry();
  reg.register("GET", /^\/api\/courses\/\d+$/, "courses.view");
  reg.register("DELETE", /^\/api\/courses\/\d+$/, "courses.delete"); // requires2fa
  reg.register("POST", /^\/api\/reports$/, ["grades.export", "courses.edit"]); // ANY

  it("public routes pass without an identity", () => {
    expect(checkRoute(directory, reg, "GET", "/api/health", null)).toEqual({ ok: true, permissions: [] });
  });

  it("no identity on a guarded route → 401 with the required slugs", () => {
    expect(checkRoute(directory, reg, "GET", "/api/courses/1", null)).toEqual({
      ok: false, status: 401, message: "Authentication required", required: ["courses.view"],
    });
  });

  it("2FA-gated routes surface the requirement before the permission check", () => {
    const admin = subject({ roles: [{ role: "admin" }] });
    const res = checkRoute(directory, reg, "DELETE", "/api/courses/1", admin, null, { nowSec: NOW });
    expect(res).toMatchObject({ ok: false, status: 403, requires2fa: true });
  });

  it("identity without the permission → 403; ANY-combinator passes on one match", () => {
    const viewer = subject({ roles: [{ role: "viewer" }] });
    expect(checkRoute(directory, reg, "GET", "/api/courses/1", viewer, null, { nowSec: NOW })).toEqual({ ok: true, permissions: ["courses.view"] });
    expect(checkRoute(directory, reg, "POST", "/api/reports", viewer, null, { nowSec: NOW }).ok).toBe(false);
    const editor = subject({ roles: [{ role: "editor" }, { role: "admin" }] });
    expect(checkRoute(directory, reg, "POST", "/api/reports", editor, null, { nowSec: NOW }).ok).toBe(true);
  });

  it("super admins pass every guarded route", () => {
    const s = subject({ roles: [{ role: "superadmin" }] });
    // note: even the 2FA gate applies to them — the check order is requirement-first
    const res = checkRoute(directory, reg, "DELETE", "/api/courses/1", s, null, { nowSec: NOW });
    expect(res).toMatchObject({ ok: false, status: 403, requires2fa: true });
    expect(checkRoute(directory, reg, "GET", "/api/courses/1", s, null, { nowSec: NOW }).ok).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// session cookie (yashar server/auth.ts port)

describe("session cookie", () => {
  const SECRET = "123456:TEST-NOT-A-REAL-TOKEN";
  const NOW = 1_700_000_000;
  const opts = { nowSec: NOW };

  it("round-trips a signed session", async () => {
    const cookie = await signSessionCookie({ id: 7, name: "Ada" }, SECRET, opts);
    expect(cookie).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
    expect(await readSessionCookie(cookie, SECRET, opts)).toEqual({ id: 7, name: "Ada", exp: NOW + SESSION_COOKIE_DEFAULT_TTL_SECONDS });
  });

  it("rejects a tampered payload with the original signature", async () => {
    const cookie = await signSessionCookie({ id: 7, name: "Ada" }, SECRET, opts);
    const [, sig] = cookie.split(".");
    const forged = btoa(JSON.stringify({ id: 1, name: "X", exp: NOW + 9e9 })).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    expect(await readSessionCookie(`${forged}.${sig}`, SECRET, opts)).toBeNull();
  });

  it("rejects a signature from a different secret, and everything when the secret is empty", async () => {
    const cookie = await signSessionCookie({ id: 7 }, SECRET, opts);
    expect(await readSessionCookie(cookie, "other-secret", opts)).toBeNull();
    expect(await readSessionCookie(cookie, "", opts)).toBeNull();
  });

  it("rejects malformed cookies and expired sessions", async () => {
    expect(await readSessionCookie("", SECRET, opts)).toBeNull();
    expect(await readSessionCookie("nodot", SECRET, opts)).toBeNull();
    expect(await readSessionCookie(".sig", SECRET, opts)).toBeNull();
    expect(await readSessionCookie("pay.load", SECRET, opts)).toBeNull(); // bad JSON
    const cookie = await signSessionCookie({ id: 7 }, SECRET, { ttlSeconds: 60, nowSec: NOW });
    expect(await readSessionCookie(cookie, SECRET, { nowSec: NOW + 61 })).toBeNull();
    expect(await readSessionCookie(cookie, SECRET, { nowSec: NOW + 60 })).not.toBeNull(); // exp == now passes (exp < now fails)
  });

  it("a different salt family cannot read another family's cookies", async () => {
    const cookie = await signSessionCookie({ id: 7 }, SECRET, { nowSec: NOW, salt: "family-a" });
    expect(await readSessionCookie(cookie, SECRET, { nowSec: NOW, salt: "family-b" })).toBeNull();
  });

  it("sliding renewal: fresh cookies wait a day, day-old cookies renew", async () => {
    const cookie = await signSessionCookie({ id: 7 }, SECRET, opts);
    const session = await readSessionCookie(cookie, SECRET, opts);
    const exp = session!.exp;
    expect(shouldRenewSessionCookie(exp, NOW)).toBe(false);
    expect(shouldRenewSessionCookie(exp, NOW + 60 * 60 * 23)).toBe(false); // 23h old
    expect(shouldRenewSessionCookie(exp, NOW + 60 * 60 * 25)).toBe(true); // 25h old → re-issue
    expect(shouldRenewSessionCookie(exp - 60, NOW + 60 * 60 * 25)).toBe(true);
    expect(SESSION_COOKIE_RENEW_AFTER_SECONDS).toBe(60 * 60 * 24);
  });
});

// ---------------------------------------------------------------------------
// alert cooldown (core-api alertOncePerWindow port)

describe("oncePerWindow", () => {
  it("the first caller sends; the rest of the burst stays quiet", async () => {
    const store = new MemoryCooldownStore();
    expect(await oncePerWindow(store, "db-connect", 300, { nowSec: 1_000 })).toBe(true);
    expect(await oncePerWindow(store, "db-connect", 300, { nowSec: 1_010 })).toBe(false);
    expect(await oncePerWindow(store, "db-connect", 300, { nowSec: 1_299 })).toBe(false);
    expect(await oncePerWindow(store, "db-connect", 300, { nowSec: 1_300 })).toBe(true); // cooldown over
  });

  it("different keys gate independently", async () => {
    const store = new MemoryCooldownStore();
    expect(await oncePerWindow(store, "a", 300, { nowSec: 1_000 })).toBe(true);
    expect(await oncePerWindow(store, "b", 300, { nowSec: 1_000 })).toBe(true);
  });

  it("a broken store lets the alert through (better noisy than silent)", async () => {
    const broken: never = {
      async get() { throw new Error("kv down"); },
      async put() { throw new Error("kv down"); },
    } as never;
    expect(await oncePerWindow(broken, "x", 300, { nowSec: 1_000 })).toBe(true);
  });
});
