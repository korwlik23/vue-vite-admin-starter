import { hasPermission } from "@/shared/permissions/permissions";

/** Sidebar sections; "account" items live in the header (profile, notifications). */
export type AdminNavigationGroup = "overview" | "content" | "people" | "system" | "account";

export type AdminNavigationIcon =
  | "dashboard" | "content" | "media" | "menus" | "seo"
  | "users" | "roles" | "memberships"
  | "languages" | "translations" | "settings" | "modules" | "jobs" | "audit" | "components"
  | "profile" | "notifications" | "api-keys" | "feature-flags" | "webhooks" | "search" | "import-export" | "analytics";

export interface AdminNavigationItem {
  id: string;
  /** Catalog key, e.g. "navigation.item.users". */
  labelKey: string;
  href: string;
  group: AdminNavigationGroup;
  icon: AdminNavigationIcon;
}

export const adminNavigationGroups: readonly Exclude<AdminNavigationGroup, "account">[] = [
  "overview",
  "content",
  "people",
  "system",
];

interface Candidate {
  id: string;
  href: string;
  group: AdminNavigationGroup;
  icon: AdminNavigationIcon;
  module: string;
  permission: string;
}

/** Order here is the order in the sidebar. Every entry matches its route's guard. */
const candidates: readonly Candidate[] = [
  { id: "foundation", href: "/", group: "overview", icon: "dashboard", module: "operations", permission: "operations.foundation.read.system" },
  { id: "analytics", href: "/analytics", group: "overview", icon: "analytics", module: "analytics", permission: "analytics.reports.read.system" },
  { id: "publishing", href: "/publishing/content", group: "content", icon: "content", module: "publishing", permission: "publishing.pages.read.own" },
  { id: "search", href: "/search", group: "content", icon: "search", module: "search", permission: "publishing.pages.read.own" },
  { id: "media", href: "/media", group: "content", icon: "media", module: "media", permission: "media.assets.read.own" },
  { id: "navigation", href: "/navigation/menus", group: "content", icon: "menus", module: "navigation", permission: "navigation.menus.read.own" },
  { id: "discoverability", href: "/discoverability", group: "content", icon: "seo", module: "discoverability", permission: "discoverability.seo.read.own" },
  { id: "users", href: "/users", group: "people", icon: "users", module: "identity", permission: "identity.users.read.system" },
  { id: "roles", href: "/authorization/roles", group: "people", icon: "roles", module: "authorization", permission: "authorization.roles.read.system" },
  { id: "memberships", href: "/accounts/memberships", group: "people", icon: "memberships", module: "accounts", permission: "accounts.memberships.read.system" },
  { id: "locales", href: "/localization/locales", group: "system", icon: "languages", module: "localization", permission: "localization.locales.manage.system" },
  { id: "catalog", href: "/localization/catalog", group: "system", icon: "translations", module: "localization", permission: "localization.translations.update.system" },
  { id: "settings", href: "/settings", group: "system", icon: "settings", module: "settings", permission: "settings.global.read.system" },
  { id: "feature-flags", href: "/feature-flags", group: "system", icon: "feature-flags", module: "feature_flags", permission: "feature_flags.flags.read.system" },
  { id: "webhooks", href: "/webhooks", group: "system", icon: "webhooks", module: "webhooks", permission: "webhooks.endpoints.read.system" },
  { id: "import-export", href: "/import-export", group: "system", icon: "import-export", module: "import_export", permission: "import_export.bundles.export.system" },
  { id: "modules", href: "/operations/modules", group: "system", icon: "modules", module: "operations", permission: "operations.foundation.read.system" },
  { id: "jobs", href: "/operations/jobs", group: "system", icon: "jobs", module: "operations", permission: "operations.jobs.read.system" },
  { id: "audit", href: "/audit/events", group: "system", icon: "audit", module: "audit", permission: "audit.events.read.system" },
  { id: "ui-components", href: "/ui-components", group: "system", icon: "components", module: "operations", permission: "operations.foundation.read.system" },
  { id: "notifications", href: "/notifications", group: "account", icon: "notifications", module: "notifications", permission: "notifications.inbox.read.own" },
  { id: "profile", href: "/profile", group: "account", icon: "profile", module: "identity", permission: "identity.profile.read.own" },
  { id: "api-keys", href: "/api-keys", group: "account", icon: "api-keys", module: "api_keys", permission: "api_keys.keys.read.own" },
];

export function buildAdminNavigationItems(
  moduleIDs: readonly string[],
  permissions: readonly string[],
): readonly AdminNavigationItem[] {
  return candidates
    .filter((candidate) => moduleIDs.includes(candidate.module) && hasPermission(permissions, candidate.permission))
    .map(({ id, href, group, icon }) => ({ id, labelKey: `navigation.item.${id}`, href, group, icon }));
}

/** Tabs of the iOS-style bar shown on phones and tablets, in order. "account" is always present. */
export const compactTabGroups: readonly AdminNavigationGroup[] = ["overview", "content", "people", "system", "account"];

export interface CompactTab {
  group: AdminNavigationGroup;
  /** A group with one screen opens it directly; a larger group opens its menu page. */
  href: string;
  items: readonly AdminNavigationItem[];
}

export function compactGroupHref(group: AdminNavigationGroup): string {
  return `/m/${group}`;
}

export function buildCompactTabs(items: readonly AdminNavigationItem[]): readonly CompactTab[] {
  return compactTabGroups.flatMap((group): CompactTab[] => {
    const members = items.filter((item) => item.group === group);
    if (group === "account") return [{ group, href: compactGroupHref(group), items: members }];
    if (members.length === 0) return [];
    const only = members.length === 1 ? members[0] : undefined;
    return [{ group, href: only ? only.href : compactGroupHref(group), items: members }];
  });
}

/** True when `path` is the screen of `item` or one of its sub-pages. The dashboard only matches itself. */
export function pathBelongsTo(path: string, href: string): boolean {
  if (href === "/") return path === "/";
  return path === href || path.startsWith(`${href}/`);
}

export interface CompactBackLink {
  href: string;
  labelKey: string;
}

/**
 * Where the phone navigation bar's back link goes, or undefined on a tab root.
 * A sub-page (/users/new) goes back to its screen; a screen opened from a section's
 * menu goes back to that menu; a screen outside the menu (/publishing/review) goes
 * back to the listed screen of the same area (/publishing/content).
 */
export function compactBackLink(path: string, tabs: readonly CompactTab[]): CompactBackLink | undefined {
  for (const tab of tabs) {
    const item = tab.items.find((candidate) => pathBelongsTo(path, candidate.href));
    if (!item) continue;
    if (path !== item.href) return { href: item.href, labelKey: item.labelKey };
    const menu = compactGroupHref(tab.group);
    return tab.href === menu ? { href: menu, labelKey: `navigation.group.${tab.group}` } : undefined;
  }
  const area = path.split("/")[1];
  if (!area || area === "m") return undefined;
  for (const tab of tabs) {
    const item = tab.items.find((candidate) => candidate.href.split("/")[1] === area);
    if (item) return { href: item.href, labelKey: item.labelKey };
  }
  return undefined;
}
