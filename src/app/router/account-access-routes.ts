import type { RouteRecordRaw } from "vue-router";

import type { AccountAccessClient } from "@/modules/identity/api/account-access.client";
import ActivateAccountView from "@/modules/identity/views/ActivateAccountView.vue";
import AwaitingAccessView from "@/modules/identity/views/AwaitingAccessView.vue";
import ForgotPasswordView from "@/modules/identity/views/ForgotPasswordView.vue";
import RegisterView from "@/modules/identity/views/RegisterView.vue";
import ResetPasswordView from "@/modules/identity/views/ResetPasswordView.vue";
import type { ProviderSignIn } from "@/modules/oidc/api/sign-in.client";
import ProviderCallbackView from "@/modules/oidc/views/ProviderCallbackView.vue";

export interface AccountAccessDependencies {
  client: AccountAccessClient;
  sessionRotated: (csrfToken: string) => void;
  providerSignIn?: ProviderSignIn;
}

/** Signed-out account screens. The emailed links point at /identity/activate and /identity/reset-password. */
export function createAccountAccessRoutes(
  dependencies: AccountAccessDependencies | undefined,
  shell?: { email: () => string | undefined; signOut: () => Promise<void> },
): RouteRecordRaw[] {
  if (dependencies === undefined) return [];
  const accountAccess = dependencies.client;
  return [
    // Signed in, but no role yet. The access guard sends such accounts here.
    {
      path: "/awaiting-access",
      name: "awaiting-access",
      component: AwaitingAccessView,
      props: () => ({ email: shell?.email(), signOut: shell?.signOut }),
    },
    // The API only sends people here when the oidc module is on.
    { path: "/login/oidc/:provider", name: "provider-callback", component: ProviderCallbackView, props: () => ({ signIn: dependencies.providerSignIn }) },
    { path: "/register", name: "register", component: RegisterView, props: () => ({ accountAccess }) },
    { path: "/forgot-password", name: "forgot-password", component: ForgotPasswordView, props: () => ({ accountAccess }) },
    { path: "/identity/activate", name: "activate-account", component: ActivateAccountView, props: () => ({ accountAccess }) },
    {
      path: "/identity/reset-password",
      name: "reset-password",
      component: ResetPasswordView,
      props: () => ({ accountAccess, sessionRotated: dependencies.sessionRotated }),
    },
  ];
}
