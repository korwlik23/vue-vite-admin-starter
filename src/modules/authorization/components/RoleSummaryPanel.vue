<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { Role } from "@/modules/authorization/api/roles.client";
import { UiBadge, UiButton, UiCard, UiField, UiInput } from "@/shared/components/ui";

defineProps<{ role: Role; renameName: string; busy: boolean }>();
defineEmits<{ "update:renameName": [value: string]; rename: [] }>();

const { t, formatDate } = useI18n();
</script>

<template>
  <UiCard
    :title="role.name"
    :description="t('roles.summary.description')"
  >
    <div class="summary-heading">
      <span>{{ role.account_id ? t("roles.summary.account", { id: role.account_id }) : t("roles.summary.system") }}</span>
      <UiBadge variant="neutral">
        v{{ role.version }}
      </UiBadge>
    </div>
    <form
      class="summary-form"
      :aria-label="t('roles.rename.label')"
      @submit.prevent="$emit('rename')"
    >
      <UiField
        id="rename-role-name"
        :label="t('roles.field.name')"
        required
      >
        <UiInput
          id="rename-role-name"
          :model-value="renameName"
          maxlength="128"
          required
          @update:model-value="$emit('update:renameName', $event)"
        />
      </UiField>
      <UiButton
        type="submit"
        variant="secondary"
        :disabled="busy"
      >
        {{ t("roles.rename.submit") }}
      </UiButton>
    </form>
    <p class="metadata">
      {{ t("roles.summary.updated", { date: formatDate(role.updated_at, { dateStyle: "medium", timeStyle: "short" }) }) }}
    </p>
  </UiCard>
</template>

<style scoped>
.summary-heading { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); color: var(--color-text-muted); font-size: var(--text-sm); overflow-wrap: anywhere; }
.summary-form { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: var(--space-3); margin-block: var(--space-4); }
.metadata { margin: 0; color: var(--color-text-muted); font-size: var(--text-sm); }
@media (max-width: 40rem) {
  .summary-form { grid-template-columns: minmax(0, 1fr); justify-items: start; }
}
</style>
