/**
 * Roles for Telegram identities.
 *
 * Combines the yashar pro-panel pattern (ordered env → role rules, first
 * match wins) with the TG-MiniApp RBAC concept (hierarchy levels, context
 * scoping, expiry on assignments). Pure data + functions — storage stays
 * app-side (feed `roleForTelegramId` a Map from anywhere).
 */

export type Role = string;

/** One allow-list rule; earlier rules win when an id appears in several. */
export interface RoleRule {
  role: Role;
  ids: Array<string | number>;
}

/** Parses "1, 2 ,3" style env values into positive integer ids. */
export function parseIdList(raw: string | null | undefined): number[] {
  return (raw ?? "")
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n > 0);
}

/**
 * Builds id → role from ordered rules; first rule mentioning an id wins
 * (so admin lists should come before other roles).
 */
export function buildRoleMap(rules: RoleRule[]): Map<number, Role> {
  const map = new Map<number, Role>();
  for (const rule of rules) {
    for (const id of rule.ids) {
      const n = Number(id);
      if (Number.isFinite(n) && n > 0 && !map.has(n)) map.set(n, rule.role);
    }
  }
  return map;
}

/** Resolves an id against a prebuilt map or raw rules. */
export function roleForTelegramId(id: number, map: Map<number, Role> | RoleRule[]): Role | null {
  if (!Number.isFinite(id) || id <= 0) return null;
  const resolved = Array.isArray(map) ? buildRoleMap(map) : map;
  return resolved.get(id) ?? null;
}

/** A role sourced from named env keys, e.g. `{ role: "admin", keys: ["ADMIN_IDS"] }`. */
export interface RoleEnvMapping {
  role: Role;
  keys: string[];
}

/** Builds id → role from env-style getters, earlier mappings win. */
export function envRoleMap(
  get: (key: string) => string | null | undefined,
  mappings: RoleEnvMapping[]
): Map<number, Role> {
  const rules: RoleRule[] = mappings.map((m) => ({
    role: m.role,
    ids: m.keys.flatMap((key) => parseIdList(get(key))),
  }));
  return buildRoleMap(rules);
}

// --- TG-MiniApp-style assignments (levels, context, expiry) -----------------

export interface RoleAssignment {
  role: Role;
  /** "global" or undefined applies everywhere; otherwise type + id must match. */
  contextType?: string;
  contextId?: number;
  /** Unix seconds; undefined/never expires. */
  expiresAtSec?: number | null;
}

export interface RoleContext {
  type?: string;
  id?: number;
}

/** True when the assignment is unexpired and applies to the context. */
export function assignmentApplies(
  assignment: RoleAssignment,
  context?: RoleContext | null,
  nowSec: number = Math.floor(Date.now() / 1000)
): boolean {
  if (typeof assignment.expiresAtSec === "number" && nowSec >= assignment.expiresAtSec) {
    return false;
  }
  const scope = assignment.contextType;
  if (!scope || scope === "global") return true;
  if (!context || context.type !== scope) return false;
  if (assignment.contextId !== undefined && assignment.contextId !== context.id) return false;
  return true;
}

/** Assignments that currently apply to the context, in order. */
export function activeRoles(
  assignments: RoleAssignment[],
  context?: RoleContext | null,
  nowSec: number = Math.floor(Date.now() / 1000)
): Role[] {
  const out: Role[] = [];
  for (const a of assignments) {
    if (assignmentApplies(a, context, nowSec) && !out.includes(a.role)) out.push(a.role);
  }
  return out;
}

export function hasRole(
  assignments: RoleAssignment[],
  role: Role,
  context?: RoleContext | null,
  nowSec: number = Math.floor(Date.now() / 1000)
): boolean {
  return activeRoles(assignments, context, nowSec).includes(role);
}

// --- hierarchy levels --------------------------------------------------------

/** role → level (default 0). Levels mirror TG-MiniApp's 0–100 hierarchy idea. */
export type RoleLevels = Record<Role, number>;

export function meetsLevel(
  assignments: RoleAssignment[],
  minLevel: number,
  levels: RoleLevels,
  context?: RoleContext | null,
  nowSec: number = Math.floor(Date.now() / 1000)
): boolean {
  return activeRoles(assignments, context, nowSec).some((role) => (levels[role] ?? 0) >= minLevel);
}

// --- messaging ---------------------------------------------------------------

/**
 * Message for a validly signed Telegram identity with no assigned role.
 * The id is authentic (signature-checked), so the caller can show it and the
 * admin needs it to grant access. Logging is the caller's job — packages
 * don't console.
 */
export function unassignedRoleMessage(
  user: { id: number; first_name?: string; username?: unknown },
  via: "mini-app" | "login-widget"
): string {
  const handle = typeof user.username === "string" && user.username ? ` @${user.username}` : "";
  return (
    `This Telegram account (ID ${user.id}) is not assigned a role. ` +
    `Send this ID to the admin to get access.${handle ? ` (${handle}, via ${via})` : ` (via ${via})`}`
  );
}
