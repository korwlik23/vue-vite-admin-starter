import { computed, onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import {
  assignRole as assignRoleRequest,
  createRole as createRoleRequest,
  listRoleAssignments,
  listRolePermissions,
  listRoles,
  revokeRole,
  updateRole,
  type Role,
  type RoleAssignments,
  type RolePermissions,
} from "@/modules/authorization/api/roles.client";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import { askConfirm } from "@/shared/composables/useConfirm";

export function useRoleAdministration(
  client: APIClient,
  initialAccountID?: string | (() => string | undefined),
) {
  const { t } = useI18n();
  const roles = ref<Role[]>([]);
  const selectedRoleId = ref("");
  const permissions = ref<RolePermissions>();
  const assignments = ref<RoleAssignments>();
  const loading = ref(true);
  const detailLoading = ref(false);
  const busy = ref(false);
  const errorMessage = ref("");
  const formError = ref("");
  const notice = ref("");
  const accountId = ref(resolveAccountID(initialAccountID));
  const createName = ref("");
  const renameName = ref("");
  const assignmentScope = ref<"account" | "system">("account");
  const assignmentAccountId = ref(accountId.value);
  const assignmentUserId = ref("");
  const selectedRole = computed(() => roles.value.find((role) => role.id === selectedRoleId.value));

  async function loadDetails(): Promise<void> {
    const roleID = selectedRoleId.value;
    if (roleID === "") {
      permissions.value = undefined;
      assignments.value = undefined;
      renameName.value = "";
      return;
    }
    renameName.value = selectedRole.value?.name ?? "";
    detailLoading.value = true;
    try {
      [permissions.value, assignments.value] = await Promise.all([
        listRolePermissions(client, roleID),
        listRoleAssignments(client, roleID),
      ]);
    } catch (error) {
      errorMessage.value = safeError(error).message;
    } finally {
      detailLoading.value = false;
    }
  }

  async function loadRoles(): Promise<void> {
    loading.value = true;
    errorMessage.value = "";
    try {
      roles.value = (await listRoles(client)).items;
      if (!roles.value.some((role) => role.id === selectedRoleId.value)) {
        selectedRoleId.value = roles.value[0]?.id ?? "";
      }
      await loadDetails();
    } catch (error) {
      errorMessage.value = safeError(error).message;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Giving or removing a role bumps the role's version. Keep the list in step, or the next write on
   * the same role (another assignment, a rename) is rejected as a stale edit.
   */
  function setRoleVersion(roleID: string, version: number): void {
    roles.value = roles.value.map((role) => (role.id === roleID ? { ...role, version } : role));
  }

  function selectRole(roleID: string): void {
    selectedRoleId.value = roleID;
    clearFeedback();
    void loadDetails();
  }

  async function submitCreateRole(): Promise<void> {
    const name = createName.value.trim();
    const targetAccountID = accountId.value.trim();
    if (!validate(targetAccountID !== "" && name !== "", t("roles.validation.create"))) return;
    await mutate(async () => {
      const created = await createRoleRequest(client, { scope: "account", account_id: targetAccountID, name });
      createName.value = "";
      notice.value = t("roles.created");
      await loadRoles();
      selectedRoleId.value = created.id;
      await loadDetails();
    });
  }

  async function submitRenameRole(): Promise<void> {
    const role = selectedRole.value;
    const name = renameName.value.trim();
    if (!role || !validate(name !== "", t("roles.validation.rename"))) return;
    await mutate(async () => {
      const updated = await updateRole(client, role.id, { name, expected_version: role.version });
      roles.value = roles.value.map((item) => (item.id === updated.id ? updated : item));
      renameName.value = updated.name;
      notice.value = t("roles.renamed");
    }, loadRoles);
  }

  async function submitAssignment(): Promise<void> {
    const role = selectedRole.value;
    const userID = assignmentUserId.value.trim();
    const targetAccountID = assignmentAccountId.value.trim();
    const valid = userID !== "" && (assignmentScope.value === "system" || targetAccountID !== "");
    if (!role || !validate(valid, t("roles.validation.assign"))) return;
    await mutate(async () => {
      const request = assignmentScope.value === "account"
        ? { scope: "account" as const, account_id: targetAccountID, user_id: userID, expected_version: role.version }
        : { scope: "system" as const, user_id: userID, expected_version: role.version };
      const result = await assignRoleRequest(client, role.id, request);
      setRoleVersion(role.id, result.version);
      assignmentUserId.value = "";
      notice.value = t("roles.assigned");
      await loadDetails();
    }, loadRoles);
  }

  async function removeAssignment(assignmentID: string): Promise<void> {
    const role = selectedRole.value;
    const user = assignments.value?.items.find((item) => item.assignment_id === assignmentID)?.user_id ?? "";
    if (!role) return;
    if (!(await askConfirm({
      title: t("roles.confirm.revoke", { user }),
      description: t("roles.confirm.revoke_text", { user }),
      confirmLabel: t("roles.revoke"),
      destructive: true,
    }))) return;
    await mutate(async () => {
      const result = await revokeRole(client, assignmentID, { expected_version: role.version });
      setRoleVersion(role.id, result.version);
      notice.value = t("roles.revoked");
      await loadDetails();
    }, loadRoles);
  }

  function clearFeedback(): void { notice.value = ""; formError.value = ""; }
  function validate(valid: boolean, message: string): boolean {
    clearFeedback();
    if (!valid) formError.value = message;
    return valid;
  }
  async function mutate(action: () => Promise<void>, recover?: () => Promise<void>): Promise<void> {
    clearFeedback();
    busy.value = true;
    try { await action(); } catch (error) {
      formError.value = safeError(error).message;
      if (recover) await recover();
    } finally { busy.value = false; }
  }

  onMounted(() => void loadRoles());
  return {
    roles, selectedRoleId, selectedRole, permissions, assignments, loading, detailLoading, busy,
    errorMessage, formError, notice, accountId, createName, renameName, assignmentScope,
    assignmentAccountId, assignmentUserId, loadRoles, selectRole, submitCreateRole,
    submitRenameRole, submitAssignment, removeAssignment,
  };
}

function resolveAccountID(value: string | (() => string | undefined) | undefined): string {
  return (typeof value === "function" ? value() : value) ?? "";
}
