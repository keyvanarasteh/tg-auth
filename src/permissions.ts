/**
 * The TG-MiniApp capability layer, ported from PHP to a pure, storage-free module:
 * `backend/models/Permission.php` (rwxd + extended flags, zones, dangerous/2FA),
 * `backend/services/PermissionService.php` + `repositories/PermissionRepository.php`
 * (the resolution engine: super-admin bypass → direct grant/deny → role grants, with
 * specificity beats global and level breaking ties), `middleware/PermissionMiddleware.php`
 * (require/requireAny/requireAll + the route→permission registry) and
 * `docs/db/permissions.doc.md` (the semantics this file pins in tests).
 *
 * Everything is injected: the caller supplies the permission/role directory and the
 * subject's assignments, so the same code serves a D1 row set, the engine's Telegram
 * store, or a static config. The `permission_cache` table is a consumer-side
 * optimization and stays out; `permission_inheritance_rules` are enforced by the data
 * the consumer loads, not by the checker.
 */
// ---------------------------------------------------------------------------
// capability flags

/** Unix-style base permissions (rwxd). */
export const BASE_CAPABILITIES = ['read', 'write', 'execute', 'delete'] as const;
/** Extended (academic) permissions the source platform added. */
export const EXTENDED_CAPABILITIES = ['publish', 'approve', 'grade', 'moderate', 'export', 'import'] as const;

export type BaseCapability = (typeof BASE_CAPABILITIES)[number];
export type ExtendedCapability = (typeof EXTENDED_CAPABILITIES)[number];
export type Capability = BaseCapability | ExtendedCapability;

const ALL_CAPABILITIES = [...BASE_CAPABILITIES, ...EXTENDED_CAPABILITIES] as const;

/** The flag letters for the extended set (used by the rwxd-style renderer beyond 4 slots). */
const CAPABILITY_LETTER: Record<Capability, string> = {
  read: 'r', write: 'w', execute: 'x', delete: 'd',
  publish: 'P', approve: 'A', grade: 'G', moderate: 'M', export: 'E', import: 'I',
};

export interface PermissionDef {
  /** slug, e.g. `courses.edit` — zone is its prefix by convention */
  slug: string;
  /** zone slug, e.g. `courses` */
  zone: string;
  name?: string;
  description?: string;
  capabilities: Partial<Record<Capability, boolean>>;
  /** audit-only marker; the checker treats dangerous permissions no differently */
  dangerous?: boolean;
  /** the gate requires a fresh 2FA step before this permission (surfaced via `requires2FA`) */
  requires2fa?: boolean;
}

export interface RoleDef {
  name: string;
  /** 0–100; level 100 is super admin (see SUPER_ADMIN_LEVEL) */
  level: number;
  /** inactive roles grant nothing (the SQL joins `is_active = TRUE`) */
  active?: boolean;
  /** slugs this role grants (the SQL only reads `role_permissions.is_granted = TRUE`) */
  permissions: readonly string[];
}

// ---------------------------------------------------------------------------
// subjects + contexts

export interface PermissionContext {
  type: string;
  id?: number | null;
}

/** A direct user grant — or deny (`granted: false`), which overrides everything below it. */
export interface UserPermission {
  slug: string;
  granted: boolean;
  /** specific context when set; null/undefined = global */
  context?: PermissionContext | null;
  /** unix seconds; expired rows are ignored, like `expires_at > NOW()` */
  expiresAtSec?: number | null;
}

/** A role assignment; `context` null/undefined = global. */
export interface UserRoleAssignment {
  role: string;
  context?: PermissionContext | null;
  expiresAtSec?: number | null;
}

export interface PermissionSubject {
  id: number;
  roles: readonly UserRoleAssignment[];
  /** direct grants and denies */
  permissions: readonly UserPermission[];
}

export interface PermissionDirectory {
  permissions: Readonly<Record<string, PermissionDef>>;
  roles: Readonly<Record<string, RoleDef>>;
}

export interface RbacOptions {
  nowSec?: number;
  /** context types accepted in checks (the PHP allowlist; `global` is always allowed) */
  contextTypes?: readonly string[];
  /** ids that bypass everything (the deployment's hard-coded admins) */
  superAdminIds?: readonly (number | string)[];
  /** the level that bypasses every check; default 100 */
  superAdminLevel?: number;
}

export const SUPER_ADMIN_LEVEL = 100;

/** The source platform's allowlist (SQL-injection guard at the boundary; kept for parity). */
export const DEFAULT_CONTEXT_TYPES = ['global', 'course', 'group', 'assignment', 'content_node', 'content_block'] as const;

const sameContext = (a: PermissionContext | null | undefined, b: PermissionContext | null | undefined): boolean => {
  if (!a || !b) return false;
  return a.type === b.type && (a.id ?? null) === (b.id ?? null);
};

const unexpired = (row: { expiresAtSec?: number | null }, now: number): boolean =>
  row.expiresAtSec == null || row.expiresAtSec > now;

// ---------------------------------------------------------------------------
// resolution order: super admin → direct (deny wins) → role → implicit deny

/** True when the user holds an active role at/above the super-admin level (or is on the id list). */
export function isSuperAdmin(directory: PermissionDirectory, subject: PermissionSubject, opts: RbacOptions = {}): boolean {
  if (opts.superAdminIds?.map(String).includes(String(subject.id))) return true;
  const level = opts.superAdminLevel ?? SUPER_ADMIN_LEVEL;
  const now = opts.nowSec ?? Math.floor(Date.now() / 1000);
  return subject.roles.some((a) => {
    const def = directory.roles[a.role];
    return def && def.active !== false && def.level >= level && unexpired(a, now);
  });
}

export interface CheckResult {
  /** granted or not */
  ok: boolean;
  /** how the decision was reached — mirrors the PHP resolution ladder */
  via: 'super-admin' | 'direct' | 'role' | 'none';
  /** the winning row's specificity */
  scope: 'context' | 'global' | null;
}

/**
 * The full check with its reason. Resolution: explicit DENY wins over everything; direct user
 * permission > role permission; the most specific context wins (`course:42` beats `global`);
 * the highest role level breaks ties between roles.
 */
export function checkPermission(
  directory: PermissionDirectory,
  subject: PermissionSubject,
  slug: string,
  context?: PermissionContext | null,
  opts: RbacOptions = {},
): CheckResult {
  const now = opts.nowSec ?? Math.floor(Date.now() / 1000);
  const types = opts.contextTypes ?? DEFAULT_CONTEXT_TYPES;
  if (context && context.type !== 'global' && !types.includes(context.type)) return { ok: false, via: 'none', scope: null };

  if (isSuperAdmin(directory, subject, opts)) return { ok: true, via: 'super-admin', scope: null };

  // direct user permission — specific context first, then global; both grant and deny live here
  const direct = subject.permissions.filter((p) => p.slug === slug && unexpired(p, now));
  const specificDirect = context ? direct.find((p) => sameContext(p.context, context)) : undefined;
  if (specificDirect) return { ok: specificDirect.granted, via: 'direct', scope: 'context' };
  const globalDirect = direct.find((p) => !p.context || p.context.type === 'global');
  if (globalDirect) return { ok: globalDirect.granted, via: 'direct', scope: 'global' };

  // role permissions — specific-context assignment first, then global; the highest role level wins ties
  let best: { ok: boolean; level: number; scope: 'context' | 'global' } | null = null;
  for (const assignment of subject.roles) {
    if (!unexpired(assignment, now)) continue;
    const role = directory.roles[assignment.role];
    if (!role || role.active === false || !role.permissions.includes(slug)) continue;
    const scope: 'context' | 'global' | null =
      context && sameContext(assignment.context, context) ? 'context'
      : !assignment.context || assignment.context.type === 'global' ? 'global'
      : null; // assigned to a different context: does not apply
    if (!scope) continue;
    if (!best || (scope === 'context' && best.scope !== 'context') || (scope === best.scope && role.level > best.level)) {
      best = { ok: true, level: role.level, scope };
    }
  }
  if (best) return { ok: true, via: 'role', scope: best.scope };

  return { ok: false, via: 'none', scope: null };
}

/** The boolean form the PHP service exposes as `hasPermission`. */
export const hasPermission = (
  directory: PermissionDirectory,
  subject: PermissionSubject,
  slug: string,
  context?: PermissionContext | null,
  opts: RbacOptions = {},
): boolean => checkPermission(directory, subject, slug, context, opts).ok;

/** OR-combinator: any one match grants. */
export function hasAnyPermission(
  directory: PermissionDirectory,
  subject: PermissionSubject,
  slugs: readonly string[],
  context?: PermissionContext | null,
  opts: RbacOptions = {},
): boolean {
  return slugs.some((s) => hasPermission(directory, subject, s, context, opts));
}

/** AND-combinator: every slug must match. */
export function hasAllPermissions(
  directory: PermissionDirectory,
  subject: PermissionSubject,
  slugs: readonly string[],
  context?: PermissionContext | null,
  opts: RbacOptions = {},
): boolean {
  return slugs.every((s) => hasPermission(directory, subject, s, context, opts));
}

// ---------------------------------------------------------------------------
// capability + metadata helpers (Permission.php parity)

/** The Unix-style flag string: `rwxd`, with `-` for the absent base flags. */
export function unixFlags(def: PermissionDef): string {
  return BASE_CAPABILITIES.map((c) => (def.capabilities[c] ? CAPABILITY_LETTER[c] : '-')).join('');
}

export const hasCapability = (def: PermissionDef, capability: Capability): boolean => def.capabilities[capability] === true;

/** `Permission.toArray()` parity: the JSON shape the PHP API served. */
export function permissionJson(def: PermissionDef): Record<string, unknown> {
  return {
    zone_slug: def.zone,
    slug: def.slug,
    name: def.name ?? def.slug,
    description: def.description ?? null,
    flags: unixFlags(def),
    capabilities: Object.fromEntries(ALL_CAPABILITIES.map((c) => [c, def.capabilities[c] === true])),
    is_dangerous: def.dangerous === true,
    requires_2fa: def.requires2fa === true,
  };
}

export const requires2FA = (directory: PermissionDirectory, slug: string): boolean =>
  directory.permissions[slug]?.requires2fa === true;

export const isDangerous = (directory: PermissionDirectory, slug: string): boolean =>
  directory.permissions[slug]?.dangerous === true;

/** Every permission the user effectively holds in a context (direct grants + role grants,
 * direct denies removed). The `getEffectivePermissions` equivalent. */
export function effectivePermissions(
  directory: PermissionDirectory,
  subject: PermissionSubject,
  context?: PermissionContext | null,
  opts: RbacOptions = {},
): string[] {
  return Object.keys(directory.permissions).filter((slug) => hasPermission(directory, subject, slug, context, opts));
}

// ---------------------------------------------------------------------------
// context extraction + route registry (PermissionMiddleware.php parity)

export interface PathContextRule {
  /** path segment, e.g. `courses` */
  segment: string;
  /** context type it maps to */
  type: string;
}

const DEFAULT_PATH_RULES: PathContextRule[] = [
  { segment: 'courses', type: 'course' },
  { segment: 'assignments', type: 'assignment' },
  { segment: 'groups', type: 'group' },
];

/** `/api/courses/42` → `{ type: 'course', id: 42 }` — the first matching segment wins. */
export function contextFromPath(path: string, rules: readonly PathContextRule[] = DEFAULT_PATH_RULES): PermissionContext | null {
  for (const rule of rules) {
    const m = new RegExp(`/${rule.segment}/(\\d+)`).exec(path);
    if (m) return { type: rule.type, id: Number(m[1]) };
  }
  return null;
}

export interface RoutePermissionRule {
  method: string; // upper-case, or '*' for any
  /** full-match regex source, like the PHP `#^pattern$#` */
  pattern: RegExp;
  permissions: readonly string[];
  /** true = ALL of the permissions; false (default) = ANY */
  requireAll: boolean;
}

/** The `RoutePermissions` static registry: routes → required permissions. */
export function createRouteRegistry() {
  const routes: RoutePermissionRule[] = [];
  return {
    register(method: string, pattern: RegExp, permissions: string | readonly string[], requireAll = false): void {
      routes.push({ method: method.toUpperCase(), pattern, permissions: Array.isArray(permissions) ? permissions : [permissions], requireAll });
    },
    /** Register many routes under one permission (`RoutePermissions.group`). */
    group(permission: string, defs: readonly { method?: string; pattern: RegExp }[]): void {
      for (const d of defs) this.register(d.method ?? 'GET', d.pattern, permission);
    },
    /** The requirement for a route, or null when the route is public. */
    getRequirements(method: string, uri: string): { permissions: readonly string[]; requireAll: boolean } | null {
      const upper = method.toUpperCase();
      for (const r of routes) {
        if (r.method !== upper && r.method !== '*') continue;
        if (r.pattern.test(uri)) return { permissions: r.permissions, requireAll: r.requireAll };
      }
      return null;
    },
    isPublic(method: string, uri: string): boolean {
      return this.getRequirements(method, uri) === null;
    },
  };
}

export type RouteRegistry = ReturnType<typeof createRouteRegistry>;

export interface RouteCheckOk { ok: true; permissions: readonly string[] }
export interface RouteCheckDenied {
  ok: false;
  status: 401 | 403;
  /** 401 = no identity on the request, 403 = identity without the permission */
  message: string;
  required?: readonly string[];
  /** the route wants a fresh 2FA step first */
  requires2fa?: boolean;
}

/**
 * The `require*` middleware as a result gate (tg-auth convention — no thrown control flow):
 * `identity` null → 401; missing permission → 403 with the required slugs; 2FA surfaced first,
 * exactly like the PHP stack checked `require2FA()` before the permission.
 */
export function checkRoute(
  directory: PermissionDirectory,
  registry: RouteRegistry,
  method: string,
  uri: string,
  identity: PermissionSubject | null,
  context?: PermissionContext | null,
  opts: RbacOptions = {},
): RouteCheckOk | RouteCheckDenied {
  const requirement = registry.getRequirements(method, uri);
  if (!requirement) return { ok: true, permissions: [] };
  if (!identity) return { ok: false, status: 401, message: 'Authentication required', required: requirement.permissions };
  if (requirement.permissions.some((s) => requires2FA(directory, s))) {
    return { ok: false, status: 403, message: 'This action requires a recent two-factor verification', required: requirement.permissions, requires2fa: true };
  }
  const ok = requirement.requireAll
    ? hasAllPermissions(directory, identity, requirement.permissions, context, opts)
    : hasAnyPermission(directory, identity, requirement.permissions, context, opts);
  if (!ok) {
    return {
      ok: false,
      status: 403,
      message: 'You do not have permission to perform this action',
      required: requirement.permissions,
    };
  }
  return { ok: true, permissions: requirement.permissions };
}
