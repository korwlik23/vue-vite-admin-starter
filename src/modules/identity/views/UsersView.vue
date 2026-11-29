<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import UserDetailPanel from "@/modules/identity/components/UserDetailPanel.vue";
import UsersTable from "@/modules/identity/components/UsersTable.vue";
import { useUserDirectory } from "@/modules/identity/composables/useUserDirectory";
import type { APIClient } from "@/shared/api/client";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiButtonLink from "@/shared/components/ui/UiButtonLink.vue";
import UiEmptyState from "@/shared/components/ui/UiEmptyState.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";

/** Everyone who can sign in: filter by email or status, open one in the side panel. */
const props = defineProps<{ client: APIClient }>();

const { t } = useI18n();
const directory = useUserDirectory(props.client);
const { users, selected, selectedID, loading, detailLoading, error, filter, mutation } = directory;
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
      class="users-filter"
      :aria-label="t('users.filter.label')"
      @submit.prevent="directory.load"
    >
      <label class="field">
        {{ t("users.filter.email") }}
        <UiInput
          v-model="filter.email"
          name="email"
          type="search"
          autocomplete="off"
          placeholder="name@example.com"
        />
      </label>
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

@media (max-width: 64rem) {
  .users-layout {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 40rem) {
  .users-filter {
    grid-template-columns: minmax(0, 1fr);
  }

  .users-filter > :last-child {
    justify-self: start;
  }
}
</style>
