import { reactive, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import {
  createAdminUser,
  updateAdminUser,
  type AdminUserDetail,
} from "@/modules/identity/api/admin-users.client";
import { useAdminUserDetail } from "@/modules/identity/composables/useAdminUserDetail";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";

export interface AdminUserFormOptions {
  client: APIClient;
  mode: "create" | "edit";
  userID?: string | undefined;
}

/**
 * Create = invitation (the API emails a set-password link, so no password is collected).
 * Edit = optimistic update guarded by the user and profile versions loaded with the form.
 */
export function useAdminUserForm(options: AdminUserFormOptions) {
  const { t } = useI18n();
  const existing = useAdminUserDetail(options.client, options.userID ?? "");
  const form = reactive({
    email: "",
    display_name: "",
    timezone: "UTC",
    preferred_locale: "th",
    status: "active" as "active" | "disabled",
  });
  const saving = ref(false);
  const errorMessage = ref("");
  const notice = ref("");

  function fill(detail: AdminUserDetail): void {
    form.email = detail.user.email;
    form.display_name = detail.profile.display_name;
    form.timezone = detail.profile.timezone;
    form.preferred_locale = detail.profile.preferred_locale;
    form.status = detail.user.status;
  }

  async function loadExisting(): Promise<void> {
    await existing.load();
    if (existing.detail.value) fill(existing.detail.value);
  }

  async function invite(): Promise<void> {
    const created = await createAdminUser(options.client, {
      email: form.email.trim(),
      display_name: form.display_name.trim(),
      timezone: form.timezone.trim(),
      preferred_locale: form.preferred_locale.trim(),
    });
    notice.value = t("users.form.invited", { email: created.user.email });
    form.email = "";
    form.display_name = "";
  }

  async function saveExisting(): Promise<void> {
    const current = existing.detail.value;
    if (!current || !options.userID) return;
    const updated = await updateAdminUser(options.client, options.userID, {
      status: form.status,
      expected_version: current.user.authorization_version,
      expected_profile_version: current.profile.version,
      display_name: form.display_name.trim(),
      timezone: form.timezone.trim(),
      preferred_locale: form.preferred_locale.trim(),
    });
    existing.detail.value = updated;
    fill(updated);
    notice.value = t("users.form.saved");
  }

  async function submit(): Promise<void> {
    if (saving.value) return;
    saving.value = true;
    errorMessage.value = "";
    notice.value = "";
    try {
      if (options.mode === "edit") await saveExisting();
      else await invite();
    } catch (error) {
      errorMessage.value = safeError(error).message;
    } finally {
      saving.value = false;
    }
  }

  return { existing, form, saving, errorMessage, notice, loadExisting, submit };
}
