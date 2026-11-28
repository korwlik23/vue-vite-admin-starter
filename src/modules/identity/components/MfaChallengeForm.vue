<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiField from "@/shared/components/ui/UiField.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiRadio from "@/shared/components/ui/UiRadio.vue";

type Method = "totp" | "recovery_code";

const props = defineProps<{
  methods: Method[];
  onSubmit: (input: { method: Method; code: string }) => Promise<unknown> | unknown;
}>();

const { t } = useI18n();
const method = ref<Method>(props.methods[0] ?? "totp");
const code = ref("");
const pending = ref(false);
const error = ref("");
const label = computed(() =>
  method.value === "recovery_code" ? t("auth.mfa.recovery_code") : t("auth.mfa.code"),
);

async function submit(): Promise<void> {
  if (pending.value) {
    return;
  }
  const normalized = code.value.trim();
  if (normalized === "") {
    error.value = t("auth.mfa.code_required");
    return;
  }
  pending.value = true;
  error.value = "";
  try {
    await props.onSubmit({ method: method.value, code: normalized });
  } catch {
    error.value = t("auth.mfa.failed");
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <form
    class="mfa-form"
    :aria-busy="pending"
    @submit.prevent="submit"
  >
    <fieldset
      v-if="methods.length > 1"
      class="mfa-form__methods"
    >
      <legend>{{ t("auth.mfa.method") }}</legend>
      <UiRadio
        v-model="method"
        value="totp"
        name="mfa-method"
      >
        {{ t("auth.mfa.method_totp") }}
      </UiRadio>
      <UiRadio
        v-model="method"
        value="recovery_code"
        name="mfa-method"
      >
        {{ t("auth.mfa.method_recovery") }}
      </UiRadio>
    </fieldset>
    <UiField
      id="mfa-code"
      :label="label"
      :error="error"
    >
      <UiInput
        id="mfa-code"
        v-model="code"
        :inputmode="method === 'totp' ? 'numeric' : 'text'"
        autocomplete="one-time-code"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error ? 'mfa-code-error' : undefined"
      />
    </UiField>
    <UiButton
      type="submit"
      size="lg"
      :loading="pending"
      :loading-label="t('auth.mfa.submitting')"
    >
      {{ t("auth.mfa.submit") }}
    </UiButton>
  </form>
</template>

<style scoped>
.mfa-form {
  display: grid;
  gap: var(--space-4);
}

.mfa-form__methods {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.mfa-form__methods legend {
  padding-inline: var(--space-1);
  font-size: var(--text-sm);
  font-weight: 600;
}
</style>
