<script setup lang="ts">
import { onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { getEffectivePermissions } from "@/modules/authorization/api/permissions.client";
import {
  createFeatureFlag,
  deleteFeatureFlag,
  listFeatureFlags,
  updateFeatureFlag,
  type FeatureFlag,
  type FeatureFlagCreateRequest,
} from "@/modules/feature-flags/api/feature-flags.client";
import FeatureFlagForm from "@/modules/feature-flags/components/FeatureFlagForm.vue";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import { UiBadge, UiButton, UiCard, UiEmptyState, UiPage, UiPageHeader } from "@/shared/components/ui";
import { askConfirm } from "@/shared/composables/useConfirm";
import { useMutationState } from "@/shared/composables/useMutationState";
import { hasPermission } from "@/shared/permissions/permissions";

/** Feature flags for the whole system; people without the manage permission see them read-only. */
const props = defineProps<{ client: APIClient }>();

const { t } = useI18n();
const flags = ref<FeatureFlag[]>([]);
const canManage = ref(false);
const editing = ref("");
const formVersion = ref(0);
const loading = ref(true);
const error = ref("");
const mutation = useMutationState();

onMounted(() => void load());

async function load(): Promise<void> {
  loading.value = true;
  error.value = "";
  try {
    const [list, effective] = await Promise.all([listFeatureFlags(props.client), getEffectivePermissions(props.client)]);
    flags.value = list;
    canManage.value = hasPermission(effective.permissions, "feature_flags.flags.manage.system");
  } catch (cause) {
    error.value = safeError(cause).message;
  } finally {
    loading.value = false;
  }
}

async function create(request: FeatureFlagCreateRequest): Promise<void> {
  const created = await mutation.run("new", () => createFeatureFlag(props.client, request), t("feature_flags.created", { key: request.key }));
  if (!created) return;
  flags.value = [...flags.value, created].sort((a, b) => (a.key < b.key ? -1 : 1));
  formVersion.value += 1;
}

async function update(flag: FeatureFlag, request: FeatureFlagCreateRequest): Promise<void> {
  const { key, ...values } = request;
  const updated = await mutation.run(
    flag.key,
    () => updateFeatureFlag(props.client, key, { ...values, expected_version: flag.version }),
    t("feature_flags.updated", { key }),
  );
  if (!updated) return;
  flags.value = flags.value.map((item) => (item.key === updated.key ? updated : item));
  editing.value = "";
}

async function remove(flag: FeatureFlag): Promise<void> {
  if (!(await askConfirm({
    title: t("feature_flags.delete_confirm", { key: flag.key }),
    description: t("feature_flags.delete_confirm_text", { key: flag.key }),
    confirmLabel: t("feature_flags.delete"),
    destructive: true,
  }))) return;
  const removed = await mutation.run(flag.key, () => deleteFeatureFlag(props.client, flag.key), t("feature_flags.deleted", { key: flag.key }));
  if (removed) flags.value = flags.value.filter((item) => item.key !== flag.key);
}

function status(flag: FeatureFlag): string {
  if (!flag.enabled || flag.rollout_percentage === 0) return t("feature_flags.status.off");
  if (flag.rollout_percentage === 100) return t("feature_flags.status.on");
  return t("feature_flags.status.partial", { percentage: flag.rollout_percentage });
}
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('feature_flags.title')"
      :description="t('feature_flags.summary')"
    />
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <ScreenState
      :loading="loading"
      :error="error"
      :retry="load"
      :loading-label="t('feature_flags.loading')"
    >
      <UiCard
        v-if="canManage"
        :title="t('feature_flags.create.title')"
      >
        <FeatureFlagForm
          :key="formVersion"
          :busy="mutation.busy.value === 'new'"
          @submit="create"
        />
      </UiCard>
      <UiEmptyState
        v-if="flags.length === 0"
        :title="t('feature_flags.empty_title')"
        :description="t('feature_flags.empty_body')"
      />
      <UiCard
        v-for="flag in flags"
        v-else
        :key="flag.key"
        :title="flag.key"
      >
        <FeatureFlagForm
          v-if="editing === flag.key"
          :flag="flag"
          :busy="mutation.busy.value === flag.key"
          @submit="update(flag, $event)"
          @cancel="editing = ''"
        />
        <div
          v-else
          class="flag-row"
        >
          <p v-if="flag.description">
            {{ flag.description }}
          </p>
          <div class="flag-line">
            <UiBadge :variant="flag.enabled && flag.rollout_percentage > 0 ? 'success' : 'neutral'">
              {{ status(flag) }}
            </UiBadge>
            <UiBadge
              v-if="flag.public"
              variant="neutral"
            >
              {{ t("feature_flags.public") }}
            </UiBadge>
          </div>
          <div
            v-if="canManage"
            class="flag-line"
          >
            <UiButton
              type="button"
              size="sm"
              :aria-label="t('feature_flags.edit_of', { key: flag.key })"
              @click="editing = flag.key"
            >
              {{ t("feature_flags.edit") }}
            </UiButton>
            <UiButton
              type="button"
              variant="danger-quiet"
              size="sm"
              :loading="mutation.busy.value === flag.key"
              :aria-label="t('feature_flags.delete_of', { key: flag.key })"
              @click="remove(flag)"
            >
              {{ t("feature_flags.delete") }}
            </UiButton>
          </div>
        </div>
      </UiCard>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.flag-row {
  display: grid;
  gap: var(--space-3);
}
.flag-line {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
</style>
