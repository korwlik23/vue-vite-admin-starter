<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { FeatureFlag, FeatureFlagCreateRequest } from "@/modules/feature-flags/api/feature-flags.client";
import { UiButton, UiCheckbox, UiField, UiInput } from "@/shared/components/ui";

/** Creates a flag, or edits one when `flag` is given (its key cannot change). */
const props = defineProps<{ flag?: FeatureFlag; busy: boolean }>();
const emit = defineEmits<{ submit: [request: FeatureFlagCreateRequest]; cancel: [] }>();

const { t } = useI18n();
const id = props.flag ? `flag-${props.flag.key}` : "flag-new";
const key = ref(props.flag?.key ?? "");
const description = ref(props.flag?.description ?? "");
const percentage = ref<string | number>(props.flag?.rollout_percentage ?? 100);
const enabled = ref(props.flag?.enabled ?? false);
const isPublic = ref(props.flag?.public ?? false);
const rollout = computed(() => (String(percentage.value).trim() === "" ? Number.NaN : Number(percentage.value)));
const ready = computed(
  () =>
    /^[a-z][a-z0-9]*([._-][a-z0-9]+)*$/.test(key.value.trim()) &&
    Number.isInteger(rollout.value) && rollout.value >= 0 && rollout.value <= 100,
);

function submit(): void {
  if (!ready.value) return;
  emit("submit", {
    key: key.value.trim(),
    description: description.value.trim(),
    enabled: enabled.value,
    rollout_percentage: rollout.value,
    public: isPublic.value,
  });
}
</script>

<template>
  <form
    class="flag-form"
    :aria-label="props.flag ? t('feature_flags.edit_of', { key: props.flag.key }) : t('feature_flags.create.title')"
    @submit.prevent="submit"
  >
    <UiField
      v-if="!props.flag"
      :id="`${id}-key`"
      :label="t('feature_flags.key')"
      :hint="t('feature_flags.key_hint')"
      required
    >
      <UiInput
        :id="`${id}-key`"
        v-model="key"
        maxlength="64"
        autocomplete="off"
      />
    </UiField>
    <UiField
      :id="`${id}-description`"
      :label="t('feature_flags.description')"
    >
      <UiInput
        :id="`${id}-description`"
        v-model="description"
        maxlength="200"
        autocomplete="off"
      />
    </UiField>
    <UiField
      :id="`${id}-rollout`"
      :label="t('feature_flags.rollout')"
      :hint="t('feature_flags.rollout_hint')"
      required
    >
      <UiInput
        :id="`${id}-rollout`"
        v-model="percentage"
        type="number"
        min="0"
        max="100"
        step="1"
      />
    </UiField>
    <UiCheckbox
      :id="`${id}-enabled`"
      v-model="enabled"
    >
      {{ t("feature_flags.enabled") }}
    </UiCheckbox>
    <UiCheckbox
      :id="`${id}-public`"
      v-model="isPublic"
    >
      {{ t("feature_flags.public_hint") }}
    </UiCheckbox>
    <div class="flag-actions">
      <UiButton
        type="submit"
        :disabled="!ready"
        :loading="props.busy"
      >
        {{ props.flag ? t("feature_flags.save") : t("feature_flags.create.submit") }}
      </UiButton>
      <UiButton
        v-if="props.flag"
        type="button"
        variant="ghost"
        @click="emit('cancel')"
      >
        {{ t("feature_flags.cancel") }}
      </UiButton>
    </div>
  </form>
</template>

<style scoped>
.flag-form {
  display: grid;
  gap: var(--space-4);
}
.flag-actions {
  display: flex;
  gap: var(--space-2);
}
</style>
