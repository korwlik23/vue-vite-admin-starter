<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { Membership } from "@/modules/accounts/api/memberships.client";
import { accessStatusVariant } from "@/shared/format/access-status";
import UiBadge from "@/shared/components/ui/UiBadge.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiTableFrame from "@/shared/components/ui/UiTableFrame.vue";

/** One row per member of the account, with the enable / disable action. */
defineProps<{ members: readonly Membership[]; busyId: string }>();
defineEmits<{ toggle: [member: Membership] }>();

const { t, formatDate } = useI18n();
</script>

<template>
  <UiTableFrame stack>
    <table class="members-table">
      <caption class="sr-only">
        {{ t("memberships.caption") }}
      </caption>
      <thead>
        <tr>
          <th scope="col">
            {{ t("memberships.field.user") }}
          </th>
          <th scope="col">
            {{ t("memberships.field.account") }}
          </th>
          <th scope="col">
            {{ t("memberships.field.status") }}
          </th>
          <th scope="col">
            {{ t("memberships.field.since") }}
          </th>
          <th scope="col">
            <span class="sr-only">{{ t("memberships.field.actions") }}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="member in members"
          :key="member.id"
        >
          <th scope="row">
            {{ member.user_email }}
          </th>
          <td class="mono">
            {{ member.account_slug }}
          </td>
          <td>
            <UiBadge :variant="accessStatusVariant(member.status)">
              {{ t(`memberships.status.${member.status}`) }}
            </UiBadge>
          </td>
          <td>{{ formatDate(member.created_at) }}</td>
          <td
            class="members-table__action"
            data-stack="actions"
          >
            <UiButton
              size="sm"
              :variant="member.status === 'active' ? 'danger-quiet' : 'secondary'"
              type="button"
              :aria-label="t(member.status === 'active' ? 'memberships.disable_of' : 'memberships.enable_of', { email: member.user_email })"
              :loading="busyId === member.id"
              :loading-label="t('common.actions.saving')"
              :disabled="busyId !== '' && busyId !== member.id"
              @click="$emit('toggle', member)"
            >
              {{ member.status === "active" ? t("memberships.disable") : t("memberships.enable") }}
            </UiButton>
          </td>
        </tr>
      </tbody>
    </table>
  </UiTableFrame>
</template>

<style scoped>
.members-table th[scope="row"] {
  vertical-align: middle;
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: 600;
  text-transform: none;
  white-space: nowrap;
}

.members-table td {
  font-size: var(--text-sm);
  vertical-align: middle;
  white-space: nowrap;
}

.members-table__action {
  text-align: end;
  white-space: nowrap;
}
</style>
