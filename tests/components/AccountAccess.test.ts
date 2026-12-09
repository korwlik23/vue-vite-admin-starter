import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { createMemoryHistory, createRouter } from "vue-router";

import type { AccountAccessClient } from "@/modules/identity/api/account-access.client";
import ActivateAccountView from "@/modules/identity/views/ActivateAccountView.vue";
import ForgotPasswordView from "@/modules/identity/views/ForgotPasswordView.vue";
import RegisterView from "@/modules/identity/views/RegisterView.vue";
import ResetPasswordView from "@/modules/identity/views/ResetPasswordView.vue";
import { APIError } from "@/shared/api/errors";

function client(overrides: Partial<AccountAccessClient> = {}): AccountAccessClient {
  return {
    register: vi.fn().mockResolvedValue(undefined),
    requestRecovery: vi.fn().mockResolvedValue(undefined),
    activate: vi.fn().mockResolvedValue(undefined),
    resetPassword: vi.fn().mockResolvedValue("rotated-csrf"),
    ...overrides,
  };
}

async function mountAt(path: string, component: object, props: Record<string, unknown>) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/login", component: { template: "<p />" } },
      { path: path.split("?")[0]!, component },
    ],
  });
  await router.push(path);
  await router.isReady();
  const wrapper = mount(component, { props, global: { plugins: [router] } });
  await flushPromises();
  return { wrapper, router };
}

describe("signed-out account screens", () => {
  it("sends a sign-up request and shows the same answer for any address", async () => {
    const accountAccess = client();
    const { wrapper } = await mountAt("/register", RegisterView, { accountAccess });

    await wrapper.get("#register-name").setValue("Somchai");
    await wrapper.get("#register-email").setValue("new@example.com");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(accountAccess.register).toHaveBeenCalledWith({ email: "new@example.com", display_name: "Somchai" });
    expect(wrapper.text()).toContain("Check your email");
    expect(wrapper.find("form").exists()).toBe(false);
  });

  it("says sign-up is closed when the API does not offer it", async () => {
    const accountAccess = client({
      register: vi.fn().mockRejectedValue(new APIError({ code: "request_failed", message: "x", status: 404 })),
    });
    const { wrapper } = await mountAt("/register", RegisterView, { accountAccess });

    await wrapper.get("#register-email").setValue("new@example.com");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(wrapper.get("[role=alert]").text()).toContain("Sign-up is turned off");
  });

  it("requests a reset link without revealing whether the account exists", async () => {
    const accountAccess = client();
    const { wrapper } = await mountAt("/forgot-password", ForgotPasswordView, { accountAccess });

    await wrapper.get("#forgot-email").setValue("someone@example.com");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(accountAccess.requestRecovery).toHaveBeenCalledWith("someone@example.com");
    expect(wrapper.text()).toContain("If an account uses this address");
  });

  it("activates with the link token, then removes the token from the address bar", async () => {
    const accountAccess = client();
    const { wrapper, router } = await mountAt("/identity/activate?token=abc123", ActivateAccountView, { accountAccess });

    expect(router.currentRoute.value.query.token).toBeUndefined();
    await wrapper.get("#activate-password").setValue("correct horse battery");
    await wrapper.get("#activate-confirmation").setValue("correct horse battery");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(accountAccess.activate).toHaveBeenCalledWith("abc123", "correct horse battery");
    expect(wrapper.text()).toContain("Your account is ready");
  });

  it("checks length and confirmation before calling the API", async () => {
    const accountAccess = client();
    const { wrapper } = await mountAt("/identity/activate?token=abc123", ActivateAccountView, { accountAccess });

    await wrapper.get("#activate-password").setValue("short");
    await wrapper.get("#activate-confirmation").setValue("different");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(accountAccess.activate).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain("12–128 characters");
    expect(wrapper.text()).toContain("do not match");
  });

  it("shows an invalid-link message and no form without a token", async () => {
    const { wrapper } = await mountAt("/identity/activate", ActivateAccountView, { accountAccess: client() });

    expect(wrapper.find("form").exists()).toBe(false);
    expect(wrapper.text()).toContain("invalid or has expired");
  });

  it("resets the password and hands over the rotated session's CSRF token", async () => {
    const accountAccess = client();
    const sessionRotated = vi.fn();
    const { wrapper } = await mountAt("/identity/reset-password?token=r1", ResetPasswordView, {
      accountAccess,
      sessionRotated,
    });

    await wrapper.get("#reset-password").setValue("a much better password");
    await wrapper.get("#reset-confirmation").setValue("a much better password");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(accountAccess.resetPassword).toHaveBeenCalledWith("r1", "a much better password");
    expect(sessionRotated).toHaveBeenCalledWith("rotated-csrf");
    expect(wrapper.text()).toContain("Password changed");
  });

  it("reports an expired reset link", async () => {
    const accountAccess = client({
      resetPassword: vi.fn().mockRejectedValue(new APIError({ code: "invalid_token", message: "x", status: 400 })),
    });
    const { wrapper } = await mountAt("/identity/reset-password?token=old", ResetPasswordView, {
      accountAccess,
      sessionRotated: vi.fn(),
    });

    await wrapper.get("#reset-password").setValue("a much better password");
    await wrapper.get("#reset-confirmation").setValue("a much better password");
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    expect(wrapper.get("[role=alert]").text()).toContain("invalid or has expired");
  });
});

describe("awaiting access screen", () => {
  it("explains the missing role and signs out", async () => {
    const { default: AwaitingAccessView } = await import("@/modules/identity/views/AwaitingAccessView.vue");
    const signOut = vi.fn().mockResolvedValue(undefined);
    const wrapper = mount(AwaitingAccessView, { props: { email: "new@example.com", signOut } });

    expect(wrapper.text()).toContain("new@example.com");
    expect(wrapper.text()).toContain("no administrator has given this account a role");
    await wrapper.findAll("button").find((button) => button.text() === "Sign out")!.trigger("click");
    expect(signOut).toHaveBeenCalledOnce();
  });
});
