<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { RolePermissions } from "@/modules/authorization/api/roles.client";
import LoadingState from "@/shared/components/feedback/LoadingState.vue";
import { UiBadge, UiCard, UiEmptyState, UiTableFrame } from "@/shared/components/ui";

defineProps<{ permissions: RolePermissions | undefined; loading: boolean }>();

const { t } = useI18n();
</script>

<template>
  <UiCard
    :title="t('roles.permissions.title')"
    :description="t('roles.permissions.description')"
  >
    <LoadingState
      v-if="loading"
      :label="t('roles.permissions.loading')"
    />
    <UiTableFrame
      v-else-if="permissions && permissions.items.length > 0"
      stack
    >
      <table class="permission-table">
        <caption class="sr-only">
          {{ t("roles.permissions.caption") }}
        </caption>
        <thead>
          <tr>
            <th scope="col">
              {{ t("roles.field.permission") }}
            </th>
            <th scope="col">
              {{ t("roles.field.tier") }}
            </th>
            <th scope="col">
              {{ t("roles.field.state") }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="permission in permissions.items"
            :key="permission.permission_key"
          >
            <td class="mono">
              {{ permission.permission_key }}
            </td>
            <td>{{ permission.tier }}</td>
            <td>
              <UiBadge :variant="permission.active ? 'success' : 'neutral'">
                {{ permission.active ? t("roles.permissions.active") : t("roles.permissions.inactive") }}
              </UiBadge>
            </td>
          </tr>
        </tbody>
      </table>
    </UiTableFrame>
    <UiEmptyState
      v-else
      :title="t('roles.permissions.empty_title')"
      :description="t('roles.permissions.empty_body')"
    />
  </UiCard>
</template>

<style scoped>
.mono { overflow-wrap: anywhere; }
.permission-table td { font-size: var(--text-sm); vertical-align: middle; }
</style>
