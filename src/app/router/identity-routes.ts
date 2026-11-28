import type { RouteRecordRaw } from "vue-router";

import AdminUserFormView from "@/modules/identity/views/AdminUserFormView.vue";
import AdminUserPasswordResetView from "@/modules/identity/views/AdminUserPasswordResetView.vue";
import ProfileView from "@/modules/identity/views/ProfileView.vue";
import UsersView from "@/modules/identity/views/UsersView.vue";
import type { APIClient } from "@/shared/api/client";

/** Identity screens; each route requires the permission of the API operation it calls. */
export function createIdentityRoutes(client: APIClient | undefined): RouteRecordRaw[] {
  const guarded = (requiredPermission: string) => ({
    requiresAuthentication: true,
    requiredModule: "identity",
    requiredPermission,
  });
  return [
    {
      path: "users",
      name: "identity-users",
      component: UsersView,
      props: () => ({ client }),
      meta: guarded("identity.users.read.system"),
    },
    {
      path: "users/new",
      name: "identity-user-create",
      component: AdminUserFormView,
      props: () => ({ client, mode: "create" }),
      meta: guarded("identity.users.create.system"),
    },
    {
      path: "users/:userID/edit",
      name: "identity-user-edit",
      component: AdminUserFormView,
      props: (to) => ({ client, mode: "edit", userID: String(to.params.userID) }),
      meta: guarded("identity.users.update.system"),
    },
    {
      path: "users/:userID/password-reset",
      name: "identity-user-password-reset",
      component: AdminUserPasswordResetView,
      props: (to) => ({ client, userID: String(to.params.userID) }),
      meta: guarded("identity.users.password_reset.system"),
    },
    {
      path: "profile",
      name: "identity-profile",
      component: ProfileView,
      props: () => ({ client }),
      meta: guarded("identity.profile.read.own"),
    },
  ];
}
