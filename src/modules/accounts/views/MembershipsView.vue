<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import MembersTable from "@/modules/accounts/components/MembersTable.vue";
import { useAccountMembers } from "@/modules/accounts/composables/useAccountMembers";
import type { APIClient } from "@/shared/api/client";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiEmptyState from "@/shared/components/ui/UiEmptyState.vue";
import UiField from "@/shared/components/ui/UiField.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";

/** Who belongs to an account, and switching one person's access to it on or off. */
const props = defineProps<{ client: APIClient; accountID?: string | (() => string | undefined) }>();

const { t } = useI18n();
const members = useAccountMembers(props.client, props.accountID);
const { accountID: account, status, mutation } = members;
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('memberships.title')"
      :description="t('memberships.summary')"
    />
    <form
      class="members-filter"
      :aria-label="t('memberships.filter.label')"
      @submit.prevent="members.load"
    >
      <UiField
        id="membership-account"
        :label="t('memberships.filter.account')"
        :hint="t('memberships.filter.account_hint')"
        required
      >
        <UiInput
          id="membership-account"
          v-model.trim="account"
          class="mono"
          autocomplete="off"
          required
        />
      </UiField>
      <UiField
        id="membership-status"
        :label="t('memberships.filter.status')"
      >
        <UiSelect
          id="membership-status"
          v-model="status"
        >
          <option value="">
            {{ t("memberships.filter.all") }}
          </option>
          <option value="active">
            {{ t("memberships.status.active") }}
          </option>
          <option value="disabled">
            {{ t("memberships.status.disabled") }}
          </option>
        </UiSelect>
      </UiField>
      <UiButton
        type="submit"
        variant="secondary"
        class="members-filter__submit"
        :disabled="members.loading.value"
      >
        {{ t("memberships.filter.submit") }}
      </UiButton>
    </form>
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <ScreenState
      :loading="members.loading.value"
      :error="members.error.value"
      :retry="account ? members.load : undefined"
      :loading-label="t('memberships.loading')"
    >
      <template v-if="members.loaded.value">
        <UiEmptyState
          v-if="members.members.value.length === 0"
          :title="t('memberships.empty_title')"
          :description="t('memberships.empty_body')"
        />
        <MembersTable
          v-else
          :members="members.members.value"
          :busy-id="mutation.busy.value"
          @toggle="members.toggle"
        />
      </template>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.members-filter {
  display: grid;
  grid-template-columns: minmax(0, 26rem) minmax(0, 12rem) auto;
  justify-content: start;
  align-items: start;
  gap: var(--space-3);
}

/* Lines the button up with the inputs, not with the hint under the account field. */
.members-filter__submit {
  margin-top: calc(var(--text-sm) * var(--line-normal) + var(--space-2));
}

@media (max-width: 48rem) {
  .members-filter {
    grid-template-columns: minmax(0, 1fr);
  }

  .members-filter__submit {
    margin-top: 0;
    justify-self: start;
  }
}
</style>
