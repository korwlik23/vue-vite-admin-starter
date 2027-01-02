<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n/i18n";
import UserDetailPanel from "@/modules/identity/components/UserDetailPanel.vue";
import UsersList from "@/modules/identity/components/UsersList.vue";
import UsersTable from "@/modules/identity/components/UsersTable.vue";
import { useUserDirectory } from "@/modules/identity/composables/useUserDirectory";
import type { APIClient } from "@/shared/api/client";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import {
  UiButton, UiEmptyState, UiField, UiPage, UiPageHeader, UiSearchInput, UiSegmented, UiSelect, UiSheet,
} from "@/shared/components/ui";
import UiButtonLink from "@/shared/components/ui/UiButtonLink.vue";
import { useCompactLayout } from "@/shared/composables/useCompactLayout";

/**
 * Everyone who can sign in: filter by email or status, open one in the side panel.
 * On phones the table becomes an iOS list, the status filter a segmented control, and the panel a sheet.
 */
const props = defineProps<{ client: APIClient }>();

const { t } = useI18n();
const compact = useCompactLayout();
const directory = useUserDirectory(props.client);
const { users, selected, selectedID, loading, detailLoading, error, filter, mutation } = directory;

const statusOptions = computed(() => [
  { value: "" as const, label: t("users.filter.all") },
  { value: "active" as const, label: t("users.status.active") },
  { value: "disabled" as const, label: t("users.status.disabled") },
]);
const sheetOpen = computed(() => compact.value && (detailLoading.value || selected.value !== undefined));

function setStatus(value: "" | "active" | "disabled"): void {
  filter.value.status = value;
  void directory.load();
}

function closeSheet(): void {
  selected.value = undefined;
}
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('users.list.title')"
      :description="t('users.list.summary')"
    >
      <template #actions>
        <UiButtonLink to="/users/new">
          {{ t("users.list.invite") }}
        </UiButtonLink>
      </template>
    </UiPageHeader>
    <form
      v-if="compact"
      class="users-search"
      role="search"
      :aria-label="t('users.filter.label')"
      @submit.prevent="directory.load"
    >
      <UiSearchInput
        v-model="filter.email"
        name="email"
        :label="t('users.filter.email')"
        autocomplete="off"
        :placeholder="t('users.filter.email')"
      />
      <UiSegmented
        :model-value="filter.status"
        name="user-status"
        :label="t('users.filter.status')"
        :options="statusOptions"
        @update:model-value="setStatus"
      />
    </form>
    <form
      v-else
      class="users-filter"
      :aria-label="t('users.filter.label')"
      @submit.prevent="directory.load"
    >
      <UiField
        id="users-filter-email"
        :label="t('users.filter.email')"
      >
        <UiSearchInput
          id="users-filter-email"
          v-model="filter.email"
          name="email"
          :label="t('users.filter.email')"
          autocomplete="off"
          placeholder="name@example.com"
        />
      </UiField>
      <label class="field">
        {{ t("users.filter.status") }}
        <UiSelect
          v-model="filter.status"
          name="status"
        >
          <option value="">{{ t("users.filter.all") }}</option>
          <option value="active">{{ t("users.status.active") }}</option>
          <option value="disabled">{{ t("users.status.disabled") }}</option>
        </UiSelect>
      </label>
      <UiButton
        type="submit"
        variant="secondary"
        :disabled="loading"
      >
        {{ t("users.filter.submit") }}
      </UiButton>
    </form>
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <ScreenState
      :loading="loading"
      :error="error"
      :retry="directory.load"
      :loading-label="t('users.list.loading')"
    >
      <UiEmptyState
        v-if="users.length === 0"
        :title="t('users.list.empty_title')"
        :description="t('users.list.empty_body')"
      />
      <UsersList
        v-else-if="compact"
        :users="users"
        @select="directory.select"
      />
      <div
        v-else
        class="users-layout"
      >
        <UsersTable
          :users="users"
          :selected-id="selectedID"
          @select="directory.select"
        />
        <UserDetailPanel
          :detail="selected"
          :loading="detailLoading"
          :busy="mutation.busy.value !== ''"
          @toggle-status="directory.toggleStatus"
        />
      </div>
    </ScreenState>
    <UiSheet
      v-if="compact"
      :open="sheetOpen"
      :title="selected?.user.email ?? ''"
      :cancel-label="t('common.actions.close')"
      @close="closeSheet"
    >
      <UserDetailPanel
        :detail="selected"
        :loading="detailLoading"
        :busy="mutation.busy.value !== ''"
        @toggle-status="directory.toggleStatus"
      />
    </UiSheet>
  </UiPage>
</template>

<style scoped>
.users-filter {
  display: grid;
  grid-template-columns: minmax(0, 18rem) minmax(0, 12rem) auto;
  justify-content: start;
  align-items: end;
  gap: var(--space-3);
}

.users-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(18rem, 1fr);
  align-items: start;
  gap: var(--space-4);
}

/* iOS search field: filled grey pill, no outline until focused. */
.users-search { display: grid; gap: var(--space-3); }
.users-search :deep(.ui-input) { min-height: 2.25rem; border-color: transparent; border-radius: var(--radius-md); background: var(--color-surface-strong); }
</style>
