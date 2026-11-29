<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import RoleDetailsPanel from "@/modules/authorization/components/RoleDetailsPanel.vue";
import RoleDirectoryPanel from "@/modules/authorization/components/RoleDirectoryPanel.vue";
import { useRoleAdministration } from "@/modules/authorization/composables/useRoleAdministration";
import type { APIClient } from "@/shared/api/client";
import LoadingState from "@/shared/components/feedback/LoadingState.vue";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import {
  UiButton,
  UiEmptyState,
  UiPage,
  UiPageHeader,
} from "@/shared/components/ui";

const props = defineProps<{
  client: APIClient;
  accountID?: string | (() => string | undefined);
}>();

const { t } = useI18n();
const state = useRoleAdministration(props.client, props.accountID);
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('roles.title')"
      :description="t('roles.summary')"
    />

    <MutationNotices
      :notice="state.notice.value"
      :error="state.formError.value || (state.roles.value.length > 0 ? state.errorMessage.value : '')"
    />

    <LoadingState
      v-if="state.loading.value"
      :label="t('roles.loading')"
    />
    <UiEmptyState
      v-else-if="state.errorMessage.value && state.roles.value.length === 0"
      :title="t('roles.unavailable_title')"
      :description="state.errorMessage.value || t('roles.unavailable_body')"
    >
      <template #action>
        <UiButton
          type="button"
          variant="secondary"
          @click="state.loadRoles"
        >
          {{ t("common.actions.retry") }}
        </UiButton>
      </template>
    </UiEmptyState>
    <div
      v-else
      class="role-layout"
    >
      <RoleDirectoryPanel
        v-model:account-id="state.accountId.value"
        v-model:create-name="state.createName.value"
        :roles="state.roles.value"
        :selected-role-id="state.selectedRoleId.value"
        :busy="state.busy.value"
        @create="state.submitCreateRole"
        @select="state.selectRole"
      />
      <RoleDetailsPanel
        v-if="state.selectedRole.value"
        v-model:assignment-account-id="state.assignmentAccountId.value"
        v-model:assignment-scope="state.assignmentScope.value"
        v-model:assignment-user-id="state.assignmentUserId.value"
        v-model:rename-name="state.renameName.value"
        :role="state.selectedRole.value"
        :permissions="state.permissions.value"
        :assignments="state.assignments.value"
        :detail-loading="state.detailLoading.value"
        :busy="state.busy.value"
        @assign="state.submitAssignment"
        @rename="state.submitRenameRole"
        @revoke="state.removeAssignment"
      />
      <UiEmptyState
        v-else
        :title="t('roles.select_title')"
        :description="t('roles.select_body')"
      />
    </div>
  </UiPage>
</template>

<style scoped>
.role-layout {
  display: grid;
  grid-template-columns: minmax(18rem, 0.8fr) minmax(0, 1.2fr);
  align-items: start;
  gap: var(--space-4);
}
@media (max-width: 72rem) {
  .role-layout { grid-template-columns: minmax(0, 1fr); }
}
</style>
