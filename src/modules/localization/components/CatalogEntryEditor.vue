<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiButton, UiField, UiInput, UiTableFrame } from "@/shared/components/ui";

const props = defineProps<{
  modelValue: Record<string, string>;
  filter?: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: Record<string, string>];
}>();

const { t } = useI18n();
const newKey = ref("");
const newValue = ref("");
const duplicate = computed(() => Object.hasOwn(props.modelValue, newKey.value.trim()));
const entries = computed(() => {
  const needle = (props.filter ?? "").trim().toLowerCase();
  return Object.entries(props.modelValue)
    .filter(([key]) => key.toLowerCase().includes(needle))
    .sort(([left], [right]) => left.localeCompare(right));
});

function update(key: string, value: string): void {
  emit("update:modelValue", { ...props.modelValue, [key]: value });
}

function remove(key: string): void {
  const next = { ...props.modelValue };
  delete next[key];
  emit("update:modelValue", next);
}

function add(): void {
  const key = newKey.value.trim();
  if (!key || duplicate.value) return;
  emit("update:modelValue", { ...props.modelValue, [key]: newValue.value });
  newKey.value = "";
  newValue.value = "";
}
</script>

<template>
  <div class="entry-editor">
    <p
      v-if="entries.length === 0"
      class="muted"
    >
      {{ t("catalog.entry.empty") }}
    </p>
    <UiTableFrame v-else>
      <table class="entry-table">
        <caption class="sr-only">
          {{ t("catalog.entry.caption") }}
        </caption>
        <thead>
          <tr>
            <th scope="col">
              {{ t("catalog.entry.key") }}
            </th>
            <th scope="col">
              {{ t("catalog.entry.value") }}
            </th>
            <th scope="col">
              <span class="sr-only">{{ t("catalog.entry.actions") }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="[key, value] in entries"
            :key="key"
          >
            <th
              scope="row"
              class="mono"
            >
              {{ key }}
            </th>
            <td>
              <UiInput
                :model-value="value"
                :disabled="disabled"
                :aria-label="t('catalog.entry.value_of', { key })"
                @update:model-value="update(key, $event)"
              />
            </td>
            <td class="entry-action">
              <UiButton
                variant="danger-quiet"
                size="sm"
                type="button"
                :disabled="disabled"
                :aria-label="t('catalog.entry.remove_of', { key })"
                @click="remove(key)"
              >
                {{ t("catalog.entry.remove") }}
              </UiButton>
            </td>
          </tr>
        </tbody>
      </table>
    </UiTableFrame>

    <form
      class="add-entry"
      :aria-label="t('catalog.entry.add_label')"
      @submit.prevent="add"
    >
      <UiField
        id="catalog-new-key"
        :label="t('catalog.entry.new_key')"
        :error="duplicate ? t('catalog.entry.exists') : ''"
      >
        <UiInput
          id="catalog-new-key"
          v-model="newKey"
          class="mono"
          autocomplete="off"
          :disabled="disabled"
          :invalid="duplicate"
          placeholder="actions.save"
        />
      </UiField>
      <UiField
        id="catalog-new-value"
        :label="t('catalog.entry.value')"
      >
        <UiInput
          id="catalog-new-value"
          v-model="newValue"
          autocomplete="off"
          :disabled="disabled"
        />
      </UiField>
      <UiButton
        type="submit"
        variant="secondary"
        :disabled="disabled || !newKey.trim() || duplicate"
      >
        {{ t("catalog.entry.add") }}
      </UiButton>
    </form>
  </div>
</template>

<style scoped>
.entry-editor { display: grid; gap: var(--space-4); }
.entry-table th[scope="row"] { width: 38%; font-size: var(--text-sm); font-weight: 500; overflow-wrap: anywhere; text-align: start; }
.entry-table th[scope="row"], .entry-table td { vertical-align: middle; }
.entry-action { width: 1%; white-space: nowrap; text-align: end; }
.add-entry {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) auto;
  align-items: end;
  gap: var(--space-3);
}
/* Phones: each key sits above its text field, so neither is cut down to a few characters. */
@media (max-width: 40rem) {
  .entry-table thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .entry-table tr { display: grid; grid-template-columns: minmax(0, 1fr) auto; }
  .entry-table th[scope="row"] { grid-column: 1 / -1; width: auto; padding-bottom: 0; border-bottom: 0; }
  .entry-table td { border-bottom: 0; }
  .entry-table tr + tr { border-top: 1px solid var(--color-border); }
  .add-entry { grid-template-columns: minmax(0, 1fr); }
  .add-entry > :last-child { justify-self: start; }
}
</style>
