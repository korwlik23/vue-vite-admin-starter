<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { AdminUserListItem } from "@/modules/identity/api/admin-users.client";
import { UiListGroup, UiListRow } from "@/shared/components/ui";

/** Phone and tablet version of the users table: one row per person, tap to open their details. */
defineProps<{ users: readonly AdminUserListItem[] }>();
defineEmits<{ select: [userID: string] }>();

const { t } = useI18n();

function summary(user: AdminUserListItem): string {
  return `${t(`users.status.${user.status}`)} · ${t("users.list.memberships", { active: user.active_membership_count, total: user.membership_count })}`;
}
</script>

<template>
  <UiListGroup :label="t('users.list.caption')">
    <UiListRow
      v-for="user in users"
      :key="user.id"
      button
      :title="user.email"
      :subtitle="summary(user)"
      :label="t('users.list.view_of', { email: user.email })"
      @select="$emit('select', user.id)"
    >
      <template #leading>
        <span
          class="user-dot"
          :data-status="user.status"
          aria-hidden="true"
        />
      </template>
    </UiListRow>
  </UiListGroup>
</template>

<style scoped>
.user-dot { width: 0.5rem; height: 0.5rem; flex: none; border-radius: var(--radius-circle); background: var(--color-success); }
.user-dot[data-status="disabled"] { background: var(--color-text-subtle); }
</style>
