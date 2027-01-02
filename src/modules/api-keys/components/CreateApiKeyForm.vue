<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { APIKeyCreateRequest } from "@/modules/api-keys/api/api-keys.client";
import { UiButton, UiCheckbox, UiField, UiInput, UiSelect } from "@/shared/components/ui";

/** Name, scopes (only permissions the user holds) and lifetime of a new key. */
const props = defineProps<{ scopes: readonly string[]; busy: boolean }>();
const emit = defineEmits<{ submit: [request: APIKeyCreateRequest] }>();

const { t } = useI18n();
const name = ref("");
const selected = ref<string[]>([]);
const lifetime = ref<string | number>(90);
const lifetimes = [30, 90, 365];
const ready = computed(() => name.value.trim() !== "" && selected.value.length > 0);

function toggle(scope: string, on: boolean): void {
  selected.value = on ? [...selected.value, scope] : selected.value.filter((item) => item !== scope);
}

function submit(): void {
  if (!ready.value) return;
  const days = Number(lifetime.value);
  emit("submit", {
    name: name.value.trim(),
    scopes: [...selected.value],
    expires_at: days > 0 ? new Date(Date.now() + days * 86_400_000).toISOString() : null,
  });
  name.value = "";
  selected.value = [];
}
</script>

<template>
  <form
    class="key-form"
    :aria-label="t('api_keys.create.title')"
    @submit.prevent="submit"
  >
    <UiField
      id="api-key-name"
      :label="t('api_keys.create.name')"
      required
    >
      <UiInput
        id="api-key-name"
        v-model="name"
        maxlength="100"
        autocomplete="off"
      />
    </UiField>
    <UiField
      id="api-key-lifetime"
      :label="t('api_keys.create.lifetime')"
    >
      <UiSelect
        id="api-key-lifetime"
        v-model="lifetime"
      >
        <option
          v-for="days in lifetimes"
          :key="days"
          :value="days"
        >
          {{ t("api_keys.create.days", { days }) }}
        </option>
        <option :value="0">
          {{ t("api_keys.create.no_expiry") }}
        </option>
      </UiSelect>
    </UiField>
    <fieldset class="key-scopes">
      <legend>{{ t("api_keys.create.scopes") }}</legend>
      <p class="muted">
        {{ t("api_keys.create.scopes_hint") }}
      </p>
      <p
        v-if="props.scopes.length === 0"
        class="muted"
      >
        {{ t("api_keys.create.no_scopes") }}
      </p>
      <UiCheckbox
        v-for="scope in props.scopes"
        :key="scope"
        :model-value="selected.includes(scope)"
        @update:model-value="toggle(scope, $event)"
      >
        <span class="mono">{{ scope }}</span>
      </UiCheckbox>
    </fieldset>
    <UiButton
      type="submit"
      :disabled="!ready"
      :loading="props.busy"
    >
      {{ t("api_keys.create.submit") }}
    </UiButton>
  </form>
</template>

<style scoped>
.key-form {
  display: grid;
  max-width: var(--content-reading);
  justify-items: start;
  gap: var(--space-4);
}
.key-form > * {
  width: 100%;
}
.key-form > :last-child {
  width: auto;
}
.key-scopes legend {
  font-size: var(--text-sm);
  font-weight: 600;
}
.key-scopes p {
  grid-column: 1 / -1;
  margin: 0 0 var(--space-1);
}
.key-scopes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
  gap: 0 var(--space-4);
  border: 0;
  padding: 0;
  margin: 0;
  max-height: 20rem;
  overflow: auto;
}
</style>
