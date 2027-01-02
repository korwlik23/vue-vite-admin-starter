import { onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { listMemberships, updateMembershipStatus, type Membership, type MembershipListQuery } from "@/modules/accounts/api/memberships.client";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import { askConfirm } from "@/shared/composables/useConfirm";
import { useMutationState } from "@/shared/composables/useMutationState";

/**
 * Members of one account. Starts on the account the session resolved to, so the list shows without
 * anyone pasting an ID; a system administrator can still type another account's ID.
 */
export function useAccountMembers(client: APIClient, initialAccountID?: string | (() => string | undefined)) {
  const { t } = useI18n();
  const accountID = ref((typeof initialAccountID === "function" ? initialAccountID() : initialAccountID) ?? "");
  const status = ref<"" | "active" | "disabled">("");
  const members = ref<Membership[]>([]);
  const loaded = ref(false);
  const loading = ref(false);
  const error = ref("");
  const mutation = useMutationState();

  async function load(): Promise<void> {
    const target = accountID.value.trim();
    error.value = "";
    if (!target) {
      members.value = [];
      loaded.value = false;
      error.value = t("memberships.account_required");
      return;
    }
    loading.value = true;
    try {
      const query: MembershipListQuery = { perPage: 50 };
      if (status.value) query.status = status.value;
      members.value = (await listMemberships(client, target, query)).items;
      loaded.value = true;
    } catch (cause) {
      error.value = safeError(cause).message;
    } finally {
      loading.value = false;
    }
  }

  async function toggle(member: Membership): Promise<void> {
    const next = member.status === "active" ? "disabled" : "active";
    const verb = next === "active" ? "enable" : "disable";
    if (!(await askConfirm({
      title: t(`memberships.confirm.${verb}`, { email: member.user_email }),
      description: t(`memberships.confirm.${verb}_text`, { email: member.user_email }),
      confirmLabel: t(`memberships.${verb}`),
      destructive: verb === "disable",
    }))) return;
    const updated = await mutation.run(
      member.id,
      () => updateMembershipStatus(client, member.account_id, member.id, next, member.authorization_version),
      t(`memberships.notice.${next === "active" ? "enabled" : "disabled"}`, { email: member.user_email }),
    );
    if (updated) members.value = members.value.map((item) => (item.id === updated.id ? updated : item));
    else await load();
  }

  onMounted(() => {
    if (accountID.value) void load();
  });

  return { accountID, status, members, loaded, loading, error, mutation, load, toggle };
}
