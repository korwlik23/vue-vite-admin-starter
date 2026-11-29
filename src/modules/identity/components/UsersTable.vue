<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { AdminUserListItem } from "@/modules/identity/api/admin-users.client";
import { accessStatusVariant } from "@/shared/format/access-status";
import UiBadge from "@/shared/components/ui/UiBadge.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiTableFrame from "@/shared/components/ui/UiTableFrame.vue";

/** One row per user; "View" opens the user in the side panel. */
defineProps<{ users: readonly AdminUserListItem[]; selectedId: string }>();
defineEmits<{ select: [userID: string] }>();

const { t, formatDate } = useI18n();
</script>

<template>
  <UiTableFrame>
    <table class="users-table">
      <caption class="sr-only">
        {{ t("users.list.caption") }}
      </caption>
      <thead>
        <tr>
          <th scope="col">
            {{ t("users.field.email") }}
          </th>
          <th scope="col">
            {{ t("users.field.status") }}
          </th>
          <th scope="col">
            {{ t("users.field.memberships") }}
          </th>
          <th scope="col">
            {{ t("users.field.joined") }}
          </th>
          <th scope="col">
            <span class="sr-only">{{ t("users.list.view") }}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="user in users"
          :key="user.id"
          :aria-selected="user.id === selectedId"
          :class="{ 'users-table__row--selected': user.id === selectedId }"
        >
          <th scope="row">
            {{ user.email }}
          </th>
          <td>
            <UiBadge :variant="accessStatusVariant(user.status)">
              {{ t(`users.status.${user.status}`) }}
            </UiBadge>
          </td>
          <td>{{ t("users.list.memberships", { active: user.active_membership_count, total: user.membership_count }) }}</td>
          <td>{{ formatDate(user.created_at) }}</td>
          <td class="users-table__action">
            <UiButton
              variant="ghost"
              size="sm"
              type="button"
              :aria-label="t('users.list.view_of', { email: user.email })"
              @click="$emit('select', user.id)"
            >
              {{ t("users.list.view") }}
            </UiButton>
          </td>
        </tr>
      </tbody>
    </table>
  </UiTableFrame>
</template>

<style scoped>
.users-table th[scope="row"] {
  vertical-align: middle;
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: 600;
  text-transform: none;
  white-space: nowrap;
}

.users-table td {
  font-size: var(--text-sm);
  vertical-align: middle;
  white-space: nowrap;
}

.users-table__row--selected > * {
  background: var(--color-action-soft);
}

.users-table__action {
  text-align: end;
  white-space: nowrap;
}
</style>
