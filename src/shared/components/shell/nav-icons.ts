import {
  ArrowLeftRight,
  Bell,
  BookText,
  Boxes,
  ChartColumn,
  Building2,
  CircleUserRound,
  Component,
  FileText,
  Flag,
  Image,
  KeyRound,
  Languages,
  LayoutDashboard,
  ListTree,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Timer,
  UserRound,
  Users,
  TextSearch,
  Webhook,
} from "@lucide/vue";
import type { Component as VueComponent } from "vue";

import type { AdminNavigationGroup, AdminNavigationIcon } from "@/app/navigation";

/** One icon per navigation entry, so the sidebar can be scanned without reading. */
export const navigationIcons: Record<AdminNavigationIcon, VueComponent> = {
  dashboard: LayoutDashboard,
  content: FileText,
  media: Image,
  menus: ListTree,
  seo: Search,
  users: Users,
  roles: ShieldCheck,
  memberships: Building2,
  languages: Languages,
  translations: BookText,
  settings: Settings,
  modules: Boxes,
  jobs: Timer,
  audit: ScrollText,
  components: Component,
  profile: UserRound,
  notifications: Bell,
  "api-keys": KeyRound,
  "feature-flags": Flag,
  webhooks: Webhook,
  search: TextSearch,
  "import-export": ArrowLeftRight,
  analytics: ChartColumn,
};

/** Tab bar icons on phones and tablets, one per navigation group. */
export const groupIcons: Record<AdminNavigationGroup, VueComponent> = {
  overview: LayoutDashboard,
  content: FileText,
  people: Users,
  system: SlidersHorizontal,
  account: CircleUserRound,
};
