import type { AdminNavigationIcon } from "@/app/navigation";

/** Background tone of each icon tile on the phone menu pages, as in iOS Settings. Values are tokens. */
export const navigationIconTones: Record<AdminNavigationIcon, string> = {
  dashboard: "var(--color-action)",
  content: "var(--color-info)",
  media: "var(--color-warning)",
  menus: "var(--color-success)",
  seo: "var(--color-action)",
  users: "var(--color-info)",
  roles: "var(--color-success)",
  memberships: "var(--color-warning)",
  languages: "var(--color-info)",
  translations: "var(--color-action)",
  settings: "var(--color-text-subtle)",
  modules: "var(--color-warning)",
  jobs: "var(--color-success)",
  audit: "var(--color-danger)",
  components: "var(--color-action)",
  profile: "var(--color-text-subtle)",
  notifications: "var(--color-danger)",
  "api-keys": "var(--color-warning)",
  "feature-flags": "var(--color-success)",
  webhooks: "var(--color-info)",
  search: "var(--color-info)",
  "import-export": "var(--color-success)",
  analytics: "var(--color-warning)",
};
