<script setup lang="ts">
import { reactive, watch } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { RedirectMutationRequest } from "@/modules/discoverability/api/redirects.client";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiCheckbox from "@/shared/components/ui/UiCheckbox.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiLocaleSelect, { type LocaleOption } from "@/shared/components/ui/UiLocaleSelect.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";

export type RedirectDraft = Pick<RedirectMutationRequest, "source_path" | "destination_path" | "locale_id" | "status_code" | "enabled">;

/** Fields of one redirect rule, used both to add a rule and to edit one in place. */
const props = withDefaults(defineProps<{
  initial: RedirectDraft;
  locales?: readonly LocaleOption[];
  submitLabel: string;
  busy?: boolean;
  idPrefix: string;
  cancellable?: boolean;
}>(), { locales: () => [], busy: false, cancellable: false });

const emit = defineEmits<{ submit: [value: RedirectDraft]; cancel: [] }>();

const { t } = useI18n();
const draft = reactive<RedirectDraft>({ ...props.initial });
const statusCodes: readonly RedirectDraft["status_code"][] = [301, 302, 307, 308];

watch(() => props.initial, (value) => Object.assign(draft, value), { deep: true });
</script>

<template>
  <form
    class="redirect-form"
    @submit.prevent="emit('submit', { ...draft })"
  >
    <div class="field-grid">
      <label
        class="field"
        :for="`${idPrefix}-source`"
      >
        {{ t("seo.redirects.source") }}
        <UiInput
          :id="`${idPrefix}-source`"
          v-model.trim="draft.source_path"
          required
          placeholder="/old-page"
        />
      </label>
      <label
        class="field"
        :for="`${idPrefix}-destination`"
      >
        {{ t("seo.redirects.destination") }}
        <UiInput
          :id="`${idPrefix}-destination`"
          v-model.trim="draft.destination_path"
          required
          placeholder="/new-page"
        />
      </label>
      <label
        class="field"
        :for="`${idPrefix}-locale`"
      >
        {{ t("seo.field.locale") }}
        <UiLocaleSelect
          :id="`${idPrefix}-locale`"
          v-model="draft.locale_id"
          :locales="locales"
          required
        />
      </label>
      <label
        class="field"
        :for="`${idPrefix}-status`"
      >
        {{ t("seo.redirects.status") }}
        <UiSelect
          :id="`${idPrefix}-status`"
          v-model="draft.status_code"
        >
          <option
            v-for="code in statusCodes"
            :key="code"
            :value="code"
          >
            {{ code }} · {{ t(`seo.redirects.code_${code}`) }}
          </option>
        </UiSelect>
      </label>
    </div>
    <div class="redirect-form__footer">
      <UiCheckbox v-model="draft.enabled">
        {{ t("seo.redirects.enabled") }}
      </UiCheckbox>
      <span class="redirect-form__spacer" />
      <UiButton
        v-if="cancellable"
        variant="ghost"
        size="sm"
        type="button"
        @click="emit('cancel')"
      >
        {{ t("common.actions.cancel") }}
      </UiButton>
      <UiButton
        type="submit"
        size="sm"
        :loading="busy"
        :loading-label="t('common.actions.saving')"
      >
        {{ submitLabel }}
      </UiButton>
    </div>
  </form>
</template>

<style scoped>
.redirect-form {
  display: grid;
  gap: var(--space-4);
}

.redirect-form__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.redirect-form__spacer {
  flex: 1;
}
</style>
