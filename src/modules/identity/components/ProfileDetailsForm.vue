<script setup lang="ts">
import { reactive, watch } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { UserProfile } from "@/modules/identity/api/profile.client";
import { profileLocales } from "@/modules/identity/profile-locales";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiField from "@/shared/components/ui/UiField.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";

type ProfileDraft = Pick<UserProfile, "display_name" | "timezone" | "preferred_locale">;

/** Name, time zone and language. Edits a copy, so a failed save leaves the stored profile untouched. */
const props = defineProps<{ profile: UserProfile; busy: boolean }>();
const emit = defineEmits<{ submit: [value: ProfileDraft] }>();

const { t } = useI18n();
const draft = reactive<ProfileDraft>({ display_name: "", timezone: "", preferred_locale: "en" });

watch(() => props.profile, (profile) => {
  Object.assign(draft, {
    display_name: profile.display_name,
    timezone: profile.timezone,
    preferred_locale: profile.preferred_locale,
  });
}, { immediate: true });
</script>

<template>
  <form
    class="profile-form"
    :aria-label="t('profile.details.label')"
    @submit.prevent="emit('submit', { ...draft })"
  >
    <UiField
      id="profile-display-name"
      :label="t('profile.field.display_name')"
      required
    >
      <UiInput
        id="profile-display-name"
        v-model.trim="draft.display_name"
        autocomplete="name"
        required
      />
    </UiField>
    <div class="field-grid">
      <UiField
        id="profile-timezone"
        :label="t('profile.field.timezone')"
        :hint="t('profile.field.timezone_hint')"
        required
      >
        <UiInput
          id="profile-timezone"
          v-model.trim="draft.timezone"
          placeholder="Asia/Bangkok"
          required
        />
      </UiField>
      <UiField
        id="profile-locale"
        :label="t('profile.field.locale')"
      >
        <UiSelect
          id="profile-locale"
          v-model="draft.preferred_locale"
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
    <div>
      <UiButton
        type="submit"
        :loading="busy"
        :loading-label="t('common.actions.saving')"
      >
        {{ t("profile.save") }}
      </UiButton>
    </div>
  </form>
</template>

<style scoped>
.profile-form {
  display: grid;
  gap: var(--space-5);
}
</style>
