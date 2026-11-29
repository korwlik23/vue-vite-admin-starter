<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { RoleAssignments } from "@/modules/authorization/api/roles.client";
import {
  UiButton, UiCard, UiEmptyState, UiField, UiInput, UiSelect, UiTableFrame,
} from "@/shared/components/ui";

defineProps<{
  assignments: RoleAssignments | undefined;
  assignmentScope: "account" | "system";
  assignmentAccountId: string;
  assignmentUserId: string;
  busy: boolean;
}>();
defineEmits<{
  "update:assignmentScope": [value: "account" | "system"];
  "update:assignmentAccountId": [value: string];
  "update:assignmentUserId": [value: string];
  assign: [];
  revoke: [assignmentId: string];
}>();

const { t, formatDate } = useI18n();
</script>

<template>
  <UiCard
    :title="t('roles.assign.title')"
    :description="t('roles.assign.description')"
  >
    <form
      class="assignment-form"
      :aria-label="t('roles.assign.label')"
      @submit.prevent="$emit('assign')"
    >
      <UiField
        id="assignment-user-id"
        :label="t('roles.field.user_id')"
        :hint="t('roles.assign.user_hint')"
        required
      >
        <UiInput
          id="assignment-user-id"
          class="mono"
          :model-value="assignmentUserId"
          autocomplete="off"
          required
          @update:model-value="$emit('update:assignmentUserId', $event)"
        />
      </UiField>
      <UiField
        id="assignment-scope"
        :label="t('roles.field.scope')"
      >
        <UiSelect
          id="assignment-scope"
          :model-value="assignmentScope"
          @update:model-value="$emit('update:assignmentScope', $event as 'account' | 'system')"
        >
          <option value="account">
            {{ t("roles.scope.account") }}
          </option>
          <option value="system">
            {{ t("roles.scope.system") }}
          </option>
        </UiSelect>
      </UiField>
      <UiField
        v-if="assignmentScope === 'account'"
        id="assignment-account-id"
        class="assignment-form__wide"
        :label="t('roles.field.account_id')"
        required
      >
        <UiInput
          id="assignment-account-id"
          class="mono"
          :model-value="assignmentAccountId"
          autocomplete="off"
          required
          @update:model-value="$emit('update:assignmentAccountId', $event)"
        />
      </UiField>
      <div class="assignment-form__submit">
        <UiButton
          type="submit"
          :disabled="busy"
        >
          {{ t("roles.assign.submit") }}
        </UiButton>
      </div>
    </form>

    <UiTableFrame
      v-if="assignments && assignments.items.length > 0"
      stack
    >
      <table class="assignment-table">
        <caption class="sr-only">
          {{ t("roles.assign.caption") }}
        </caption>
        <thead>
          <tr>
            <th scope="col">
              {{ t("roles.field.user_id") }}
            </th>
            <th scope="col">
              {{ t("roles.field.scope") }}
            </th>
            <th scope="col">
              {{ t("roles.field.given") }}
            </th>
            <th scope="col">
              <span class="sr-only">{{ t("roles.field.actions") }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="assignment in assignments.items"
            :key="assignment.assignment_id"
          >
            <td class="mono">
              {{ assignment.user_id }}
            </td>
            <td>{{ t(`roles.scope.${assignment.scope}`) }}</td>
            <td>{{ formatDate(assignment.created_at) }}</td>
            <td
              class="assignment-action"
              data-stack="actions"
            >
              <UiButton
                type="button"
                variant="danger-quiet"
                size="sm"
                :disabled="busy"
                :aria-label="t('roles.revoke_of', { user: assignment.user_id })"
                @click="$emit('revoke', assignment.assignment_id)"
              >
                {{ t("roles.revoke") }}
              </UiButton>
            </td>
          </tr>
        </tbody>
      </table>
    </UiTableFrame>
    <UiEmptyState
      v-else
      :title="t('roles.assign.empty_title')"
      :description="t('roles.assign.empty_body')"
    />
  </UiCard>
</template>

<style scoped>
.assignment-form { display: grid; gap: var(--space-4); margin-bottom: var(--space-5); align-items: start; }
.mono { overflow-wrap: anywhere; }
.assignment-table td { font-size: var(--text-sm); vertical-align: middle; }
.assignment-action { text-align: end; white-space: nowrap; }
@media (min-width: 48rem) {
  .assignment-form { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .assignment-form__submit, .assignment-form__wide { grid-column: 1 / -1; }
}
</style>
