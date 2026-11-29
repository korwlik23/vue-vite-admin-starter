<script setup lang="ts">
import { computed, onMounted } from "vue";

import { useI18n } from "@/i18n/i18n";
import { useAdminUserForm } from "@/modules/identity/composables/useAdminUserForm";
import { profileLocales } from "@/modules/identity/profile-locales";
import type { APIClient } from "@/shared/api/client";
import LoadingState from "@/shared/components/feedback/LoadingState.vue";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiButtonLink from "@/shared/components/ui/UiButtonLink.vue";
import UiCard from "@/shared/components/ui/UiCard.vue";
import UiEmptyState from "@/shared/components/ui/UiEmptyState.vue";
import UiField from "@/shared/components/ui/UiField.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";

/** Invite a new user (no password: they get an email) or edit an existing one's profile and status. */
const props = defineProps<{ client: APIClient; mode: "create" | "edit"; userID?: string }>();

const { t } = useI18n();
const editing = computed(() => props.mode === "edit");
const { existing, form, saving, errorMessage, notice, loadExisting, submit } = useAdminUserForm(props);

onMounted(() => {
  if (editing.value) void loadExisting();
});
</script>

<template>
  <UiPage class="user-form-page">
    <UiPageHeader
      :title="editing ? t('users.form.edit_title') : t('users.form.invite_title')"
      :description="editing ? t('users.form.edit_summary') : t('users.form.invite_summary')"
    >
      <template #actions>
        <UiButtonLink
          to="/users"
          variant="secondary"
        >
          {{ t("users.form.back") }}
        </UiButtonLink>
      </template>
    </UiPageHeader>
    <MutationNotices
      :notice="notice"
      :error="errorMessage || existing.errorMessage.value"
    />
    <LoadingState
      v-if="editing && existing.loading.value"
      :label="t('users.form.loading')"
    />
    <UiEmptyState
      v-else-if="editing && existing.notFound.value"
      :title="t('users.not_found.title')"
      :description="t('users.not_found.body')"
    />
    <UiCard v-else-if="!editing || existing.detail.value">
      <form
        class="user-form"
        :aria-label="t('users.form.label')"
        @submit.prevent="submit"
      >
        <UiField
          id="email"
          :label="t('users.field.email')"
          required
        >
          <UiInput
            id="email"
            v-model="form.email"
            type="email"
            autocomplete="off"
            :disabled="editing"
            required
          />
        </UiField>
        <UiField
          id="display-name"
          :label="t('users.field.display_name')"
          required
        >
          <UiInput
            id="display-name"
            v-model="form.display_name"
            required
          />
        </UiField>
        <div class="field-grid">
          <UiField
            id="timezone"
            :label="t('users.field.timezone')"
            :hint="t('users.form.timezone_hint')"
            required
          >
            <UiInput
              id="timezone"
              v-model="form.timezone"
              placeholder="Asia/Bangkok"
              required
            />
          </UiField>
          <UiField
            id="preferred-locale"
            :label="t('users.field.locale')"
          >
            <UiSelect
              id="preferred-locale"
              v-model="form.preferred_locale"
            >
              <option
                v-for="option in profileLocales"
                :key="option.code"
                :value="option.code"
              >
                {{ option.name }}
              </option>
            </UiSelect>
          </UiField>
        </div>
        <UiField
          v-if="editing"
          id="status"
          :label="t('users.field.status')"
          :hint="t('users.form.status_hint')"
        >
          <UiSelect
            id="status"
            v-model="form.status"
          >
            <option value="active">
              {{ t("users.status.active") }}
            </option>
            <option value="disabled">
              {{ t("users.status.disabled") }}
            </option>
          </UiSelect>
        </UiField>
        <div>
          <UiButton
            type="submit"
            :loading="saving"
            :loading-label="editing ? t('common.actions.saving') : t('users.form.sending')"
          >
            {{ editing ? t("users.form.save") : t("users.form.invite_submit") }}
          </UiButton>
        </div>
      </form>
    </UiCard>
  </UiPage>
</template>

<style scoped>
.user-form-page {
  max-width: var(--content-reading);
}

.user-form {
  display: grid;
  gap: var(--space-5);
}
</style>
