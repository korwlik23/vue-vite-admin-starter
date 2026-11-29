<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { listSettings, updateSetting, type Setting } from "@/modules/settings/api/settings.client";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import { UiBadge, UiButton, UiCard, UiEmptyState, UiInput, UiPage, UiPageHeader } from "@/shared/components/ui";
import { useMutationState } from "@/shared/composables/useMutationState";

/** Non-secret global values, one row each, saved one at a time with the row's version. */
const props = defineProps<{ client: APIClient }>();

const { t } = useI18n();
const items = ref<Setting[]>([]);
const drafts = reactive<Record<string, string>>({});
const loading = ref(true);
const error = ref("");
const mutation = useMutationState();

onMounted(() => void load());

async function load(): Promise<void> {
  loading.value = true;
  error.value = "";
  try {
    items.value = await listSettings(props.client);
    for (const item of items.value) drafts[item.key] = item.value;
  } catch (cause) {
    error.value = safeError(cause).message;
  } finally {
    loading.value = false;
  }
}

function changed(item: Setting): boolean {
  return drafts[item.key] !== item.value;
}

async function save(item: Setting): Promise<void> {
  const value = drafts[item.key] ?? item.value;
  const result = await mutation.run(
    item.key,
    () => updateSetting(props.client, item.key, value, item.version),
    t("settings.done", { key: item.key }),
  );
  if (!result) return;
  items.value = items.value.map((current) => current.key === result.key ? result : current);
  drafts[result.key] = result.value;
}
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('settings.title')"
      :description="t('settings.summary')"
    />
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <ScreenState
      :loading="loading"
      :error="error"
      :retry="load"
      :loading-label="t('settings.loading')"
    >
      <UiEmptyState
        v-if="items.length === 0"
        :title="t('settings.empty_title')"
        :description="t('settings.empty_body')"
      />
      <UiCard
        v-else
        :title="t('settings.list.title')"
      >
        <ul
          class="settings-list"
          :aria-label="t('settings.list.label')"
        >
          <li
            v-for="item in items"
            :key="item.key"
            class="setting-row"
          >
            <form
              class="setting-form"
              :aria-label="item.key"
              @submit.prevent="save(item)"
            >
              <label
                class="setting-key"
                :for="`setting-${item.key}`"
              >
                <span class="mono">{{ item.key }}</span>
                <span class="muted">{{ t("settings.field.version", { version: item.version }) }}</span>
              </label>
              <UiInput
                :id="`setting-${item.key}`"
                :model-value="drafts[item.key] ?? item.value"
                autocomplete="off"
                @update:model-value="drafts[item.key] = $event"
              />
              <span class="setting-actions">
                <UiBadge
                  v-if="changed(item)"
                  variant="warning"
                >
                  {{ t("settings.unsaved") }}
                </UiBadge>
                <UiButton
                  v-if="changed(item)"
                  type="button"
                  variant="ghost"
                  size="sm"
                  :aria-label="t('settings.reset_of', { key: item.key })"
                  @click="drafts[item.key] = item.value"
                >
                  {{ t("settings.reset") }}
                </UiButton>
                <UiButton
                  type="submit"
                  size="sm"
                  :loading="mutation.busy.value === item.key"
                  :loading-label="t('settings.save')"
                  :disabled="!changed(item) || mutation.busy.value !== ''"
                  :aria-label="t('settings.save_of', { key: item.key })"
                >
                  {{ t("settings.save") }}
                </UiButton>
              </span>
            </form>
          </li>
        </ul>
      </UiCard>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.settings-list { display: grid; margin: 0; padding: 0; list-style: none; }
.setting-row + .setting-row { border-top: 1px solid var(--color-border); }
.setting-form {
  display: grid;
  grid-template-columns: minmax(12rem, 1fr) minmax(0, 2fr) minmax(11rem, auto);
  align-items: center;
  gap: var(--space-3);
  padding-block: var(--space-3);
}
.setting-key { display: grid; gap: var(--space-1); font-size: var(--text-sm); overflow-wrap: anywhere; }
.setting-key .muted { font-size: var(--text-xs); }
.setting-actions { display: inline-flex; align-items: center; justify-content: end; gap: var(--space-2); }
@media (max-width: 48rem) {
  .setting-form { grid-template-columns: minmax(0, 1fr); }
  .setting-actions { justify-content: start; }
}
</style>
