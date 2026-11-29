<script setup lang="ts">
import { ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { changeMyPassword } from "@/modules/identity/api/profile.client";
import type { APIClient } from "@/shared/api/client";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiField from "@/shared/components/ui/UiField.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import { useMutationState } from "@/shared/composables/useMutationState";

/** Changes the signed-in person's password. The fields are cleared after every attempt that reaches the API. */
const props = defineProps<{ client: APIClient }>();

const { t } = useI18n();
const { busy, error, notice, run } = useMutationState();
const current = ref("");
const next = ref("");
const repeat = ref("");

async function submit(): Promise<void> {
  notice.value = "";
  if (next.value.length < 12 || next.value.length > 128) {
    error.value = t("profile.password.length");
    return;
  }
  if (next.value !== repeat.value) {
    error.value = t("profile.password.mismatch");
    return;
  }
  const changed = await run("password", async () => {
    await changeMyPassword(props.client, current.value, next.value);
    return true;
  }, t("profile.password.changed"));
  current.value = "";
  if (changed) {
    next.value = "";
    repeat.value = "";
  }
}
</script>

<template>
  <form
    class="password-form"
    :aria-label="t('profile.password.label')"
    @submit.prevent="submit"
  >
    <MutationNotices
      :notice="notice"
      :error="error"
    />
    <UiField
      id="current-password"
      :label="t('profile.password.current')"
      required
    >
      <UiInput
        id="current-password"
        v-model="current"
        type="password"
        autocomplete="current-password"
        required
      />
    </UiField>
    <div class="field-grid">
      <UiField
        id="new-password"
        :label="t('profile.password.new')"
        :hint="t('profile.password.new_hint')"
        required
      >
        <UiInput
          id="new-password"
          v-model="next"
          type="password"
          autocomplete="new-password"
          required
        />
      </UiField>
      <UiField
        id="repeat-password"
        :label="t('profile.password.confirm')"
        required
      >
        <UiInput
          id="repeat-password"
          v-model="repeat"
          type="password"
          autocomplete="new-password"
          required
        />
      </UiField>
    </div>
    <div>
      <UiButton
        type="submit"
        variant="secondary"
        :loading="busy !== ''"
        :loading-label="t('common.actions.saving')"
      >
        {{ t("profile.password.submit") }}
      </UiButton>
    </div>
  </form>
</template>

<style scoped>
.password-form {
  display: grid;
  gap: var(--space-5);
}
</style>
