import type { Page, Route } from "@playwright/test";

/** Read-only API for the people screens: users, roles, account members, the signed-in profile and inbox. */
const at = (day: number, hour = 9) => `2026-08-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:00:00Z`;
const account = "4f1c2a9e-0b7d-4c55-9a43-2e8d61f0b7a1";
const page = (total: number) => ({ page: 1, per_page: 50, total_items: total, total_pages: 1 });

const people = [
  { id: "user-ploy", email: "ploy@baan.example", name: "Ploy Srisuk", locale: "th", status: "active", day: 2, memberships: 2, activeMemberships: 2 },
  { id: "user-james", email: "james.carter@baan.example", name: "James Carter", locale: "en", status: "active", day: 4, memberships: 1, activeMemberships: 1 },
  { id: "user-noi", email: "noi@baan.example", name: "Noi Chaiyaporn", locale: "th", status: "active", day: 6, memberships: 1, activeMemberships: 1 },
  { id: "user-somchai", email: "somchai.w@baan.example", name: "Somchai Wongsa", locale: "th", status: "disabled", day: 7, memberships: 1, activeMemberships: 0 },
  { id: "user-anna", email: "anna@partner.example", name: "Anna Lindqvist", locale: "en", status: "active", day: 9, memberships: 2, activeMemberships: 1 },
];

const user = (person: (typeof people)[number]) => ({
  id: person.id, email: person.email, status: person.status, authorization_version: 3, created_at: at(person.day), updated_at: at(person.day + 1),
});

function userDetail(id: string) {
  const person = people.find((item) => item.id === id);
  if (!person) return undefined;
  return {
    user: user(person),
    profile: { display_name: person.name, timezone: "Asia/Bangkok", preferred_locale: person.locale, version: 2, created_at: at(person.day), updated_at: at(person.day + 1) },
    email_verified: person.status === "active",
    memberships: [
      { id: `m-${person.id}`, account_id: account, account_slug: "baan-coffee", status: person.status, authorization_version: 2, created_at: at(person.day), updated_at: at(person.day) },
      ...(person.memberships > 1 ? [{ id: `m2-${person.id}`, account_id: "acc-2", account_slug: "baan-roastery", status: person.activeMemberships > 1 ? "active" : "disabled", authorization_version: 1, created_at: at(person.day), updated_at: at(person.day) }] : []),
    ],
  };
}

const roles = [
  { id: "role-owner", owner_type: "account", account_id: account, name: "Owners", version: 4 },
  { id: "role-editor", owner_type: "account", account_id: account, name: "Editors", version: 7 },
  { id: "role-reviewer", owner_type: "account", account_id: account, name: "Reviewers", version: 2 },
  { id: "role-support", owner_type: "system", name: "Support desk", version: 1 },
].map((role) => ({ ...role, created_at: at(1), updated_at: at(8, 15) }));

const editorPermissions = [
  ["publishing.pages.read.own", "core"], ["publishing.pages.write.own", "core"], ["publishing.revisions.read.own", "default"],
  ["media.assets.read.own", "default"], ["media.assets.write.own", "default"], ["navigation.menus.write.own", "optional"],
].map(([key, tier]) => ({ permission_key: key, tier, active: true, delegable: false }));

const assignments = [
  { user: "user-ploy", day: 3 }, { user: "user-noi", day: 6 },
].map((item, index) => ({ assignment_id: `assignment-${index + 1}`, role_id: "role-owner", scope: "account", account_id: account, user_id: item.user, created_at: at(item.day) }));

const members = people.map((person) => ({
  id: `m-${person.id}`, account_id: account, account_slug: "baan-coffee", user_id: person.id, user_email: person.email,
  status: person.status, authorization_version: 2, created_at: at(person.day), updated_at: at(person.day),
}));

const notifications = [
  { title: "Pricing page is waiting for review", body: "James Carter sent “Pricing” for review.", kind: "publishing.review", read: false, day: 9 },
  { title: "Scheduled post published", body: "“What's new in 1.4” went live at 09:00.", kind: "publishing.schedule", read: false, day: 8 },
  { title: "New sign-in from Chrome on Windows", body: "If this wasn't you, change your password.", kind: "identity.security", read: true, day: 6 },
  { title: "Somchai Wongsa was disabled", body: "Ploy Srisuk disabled the account of somchai.w@baan.example.", kind: "identity.lifecycle", read: true, day: 5 },
].map((item, index) => ({
  id: `notification-${index + 1}`, user_id: "user-ploy", title: item.title, body: item.body, kind: item.kind,
  read_at: item.read ? at(item.day, 12) : null, created_at: at(item.day, 8 + index),
}));

const peoplePermissions = [
  "operations.foundation.read.system",
  "identity.users.read.system", "identity.users.create.system", "identity.users.update.system", "identity.users.password_reset.system",
  "identity.profile.read.own", "identity.profile.manage.own",
  "authorization.roles.read.system", "accounts.memberships.read.system", "notifications.inbox.read.own",
  "oidc.identities.read.system", "oidc.identities.manage.system",
];

export async function installPeopleAPI(target: Page): Promise<void> {
  await target.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^\/api\/v1/, "");
    if (request.method() !== "GET") return json(route, { message: "Mutation not stubbed" }, 405);

    const answers: Record<string, unknown> = {
      "/auth/session": { state: "authenticated", session_id: "session-e2e", principal: { id: "user-ploy", email: "ploy@baan.example" } },
      "/operations/modules": { items: ["operations", "identity", "authorization", "accounts", "notifications", "oidc"].map((id) => ({ id, enabled: true, reconcile_revision: 1 })) },
      "/authorization/effective-permissions": { account_id: account, permissions: peoplePermissions },
      "/users": { items: people.map((person) => ({ ...user(person), membership_count: person.memberships, active_membership_count: person.activeMemberships })), page: page(people.length) },
      "/authorization/roles": { items: roles, page: page(roles.length) },
      [`/accounts/${account}/memberships`]: { items: members, page: page(members.length) },
      "/me/profile": { user_id: "user-ploy", display_name: "Ploy Srisuk", timezone: "Asia/Bangkok", preferred_locale: "th", version: 5, created_at: at(2), updated_at: at(8) },
      "/notifications": { items: notifications },
      "/auth/oidc/providers": { items: [{ id: "google", name: "Google" }, { id: "company", name: "Baan Coffee SSO" }] },
      "/users/user-james/oidc-identities": { items: [
        { id: "identity-1", provider: "google", subject: "108204268033311374519", created_at: at(3), last_login_at: at(9) },
      ] },
    };
    if (path in answers) return json(route, answers[path]);

    const detail = /^\/users\/([^/]+)$/.exec(path);
    if (detail) {
      const found = userDetail(decodeURIComponent(detail[1] ?? ""));
      return found ? json(route, found) : json(route, { title: "Not found" }, 404);
    }
    const permissions = /^\/authorization\/roles\/([^/]+)\/permissions$/.exec(path);
    if (permissions) {
      const roleID = decodeURIComponent(permissions[1] ?? "");
      return json(route, { role_id: roleID, role_version: roles.find((role) => role.id === roleID)?.version ?? 1, items: roleID === "role-support" ? [] : editorPermissions });
    }
    const roleAssignments = /^\/authorization\/roles\/([^/]+)\/assignments$/.exec(path);
    if (roleAssignments) {
      const items = assignments.filter((item) => item.role_id === decodeURIComponent(roleAssignments[1] ?? ""));
      return json(route, { items, page: page(items.length) });
    }
    return json(route, { message: `No fixture for ${path}` }, 404);
  });
}

async function json(route: Route, body: unknown, status = 200): Promise<void> {
  await route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
}
