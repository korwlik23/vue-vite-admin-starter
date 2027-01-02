import { computed, onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import {
  getAdminUser,
  listAdminUsers,
  updateAdminUserStatus,
  type AdminUserDetail,
  type AdminUserListItem,
  type AdminUserListQuery,
} from "@/modules/identity/api/admin-users.client";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import { askConfirm } from "@/shared/composables/useConfirm";
import { useMutationState } from "@/shared/composables/useMutationState";

/** The users list, its filter, the user picked for the side panel, and enabling or disabling them. */
export function useUserDirectory(client: APIClient) {
  const { t } = useI18n();
  const users = ref<AdminUserListItem[]>([]);
  const selected = ref<AdminUserDetail>();
  const loading = ref(true);
  const detailLoading = ref(false);
  const error = ref("");
  const filter = ref<{ email: string; status: "" | "active" | "disabled" }>({ email: "", status: "" });
  const mutation = useMutationState();
  const selectedID = computed(() => selected.value?.user.id ?? "");

  async function load(): Promise<void> {
    loading.value = true;
    error.value = "";
    try {
      const query: AdminUserListQuery = { perPage: 50 };
      if (filter.value.email.trim()) query.email = filter.value.email.trim();
      if (filter.value.status) query.status = filter.value.status;
      users.value = (await listAdminUsers(client, query)).items;
      if (selected.value && !users.value.some((user) => user.id === selectedID.value)) selected.value = undefined;
    } catch (cause) {
      error.value = safeError(cause).message;
    } finally {
      loading.value = false;
    }
  }

  async function select(userID: string): Promise<void> {
    detailLoading.value = true;
    mutation.error.value = "";
    try {
      selected.value = await getAdminUser(client, userID);
    } catch (cause) {
      selected.value = undefined;
      mutation.error.value = safeError(cause).message;
    } finally {
      detailLoading.value = false;
    }
  }

  async function toggleStatus(): Promise<void> {
    const user = selected.value?.user;
    if (!user) return;
    const next = user.status === "active" ? "disabled" : "active";
    const verb = next === "active" ? "enable" : "disable";
    if (!(await askConfirm({
      title: t(`users.confirm.${verb}`, { email: user.email }),
      description: t(`users.confirm.${verb}_text`, { email: user.email }),
      confirmLabel: t(`users.detail.${verb}`),
      destructive: verb === "disable",
    }))) return;
    const updated = await mutation.run(
      user.id,
      () => updateAdminUserStatus(client, user.id, next, user.authorization_version),
      t(`users.notice.${next === "active" ? "enabled" : "disabled"}`, { email: user.email }),
    );
    if (!updated) {
      // A conflict means someone else changed the user: show what is stored now.
      await select(user.id);
      return;
    }
    if (selected.value) selected.value = { ...selected.value, user: updated };
    users.value = users.value.map((item) => (item.id === updated.id ? { ...item, ...updated } : item));
  }

  onMounted(() => void load());

  return { users, selected, selectedID, loading, detailLoading, error, filter, mutation, load, select, toggleStatus };
}
