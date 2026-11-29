<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { Role } from "@/modules/authorization/api/roles.client";
import {
  UiButton, UiCard, UiEmptyState, UiField, UiInput, UiTableFrame,
} from "@/shared/components/ui";

defineProps<{
  roles: readonly Role[];
  selectedRoleId: string;
  accountId: string;
  createName: string;
  busy: boolean;
}>();
defineEmits<{
  "update:accountId": [value: string];
  "update:createName": [value: string];
  select: [roleId: string];
  create: [];
}>();

const { t } = useI18n();
</script>

<template>
  <UiCard
    :title="t('roles.directory.title')"
    :description="t('roles.directory.description')"
  >
    <UiEmptyState
      v-if="roles.length === 0"
      :title="t('roles.directory.empty_title')"
      :description="t('roles.directory.empty_body')"
    />
    <UiTableFrame v-else>
      <table class="role-table">
        <caption class="sr-only">
          {{ t("roles.directory.caption") }}
        </caption>
        <thead>
          <tr>
            <th scope="col">
              {{ t("roles.field.name") }}
            </th>
            <th scope="col">
              {{ t("roles.field.owner") }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="role in roles"
            :key="role.id"
            :class="{ 'role-table__row--selected': role.id === selectedRoleId }"
          >
            <th scope="row">
              <UiButton
                type="button"
                variant="ghost"
                size="sm"
                class="role-table__pick"
                :aria-pressed="role.id === selectedRoleId"
                @click="$emit('select', role.id)"
              >
                {{ role.name }}
              </UiButton>
            </th>
            <td>{{ t(`roles.owner.${role.owner_type}`) }}</td>
          </tr>
        </tbody>
      </table>
    </UiTableFrame>

    <form
      class="create-form"
      :aria-label="t('roles.create.label')"
      @submit.prevent="$emit('create')"
    >
      <UiField
        id="account-id"
        :label="t('roles.field.account_id')"
        required
      >
        <UiInput
          id="account-id"
          class="mono"
          :model-value="accountId"
          autocomplete="off"
          required
          @update:model-value="$emit('update:accountId', $event)"
        />
      </UiField>
      <UiField
        id="role-name"
        :label="t('roles.field.name')"
        required
      >
        <UiInput
          id="role-name"
          :model-value="createName"
          autocomplete="off"
          maxlength="128"
          required
          :placeholder="t('roles.create.placeholder')"
          @update:model-value="$emit('update:createName', $event)"
        />
      </UiField>
      <div>
        <UiButton
          type="submit"
          variant="secondary"
          :disabled="busy"
        >
          {{ t("roles.create.submit") }}
        </UiButton>
      </div>
    </form>
  </UiCard>
</template>

<style scoped>
.role-table th[scope="row"] {
  vertical-align: middle;
  text-transform: none;
}

.role-table td {
  font-size: var(--text-sm);
  vertical-align: middle;
}

.role-table__pick {
  margin-inline-start: calc(var(--space-3) * -1);
  color: var(--color-text);
}

.role-table__row--selected > * {
  background: var(--color-action-soft);
}

.role-table__row--selected .role-table__pick {
  color: var(--color-action);
}

.create-form {
  display: grid;
  gap: var(--space-3);
  margin-top: var(--space-5);
  padding-top: var(--space-5);
  border-top: 1px solid var(--color-border);
}
</style>
