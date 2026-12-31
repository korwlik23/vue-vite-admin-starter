<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import type { AdminUserDetail } from "@/modules/identity/api/admin-users.client";
import { accessStatusVariant } from "@/shared/format/access-status";
import LoadingState from "@/shared/components/feedback/LoadingState.vue";
import UiBadge from "@/shared/components/ui/UiBadge.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiButtonLink from "@/shared/components/ui/UiButtonLink.vue";
import UiCard from "@/shared/components/ui/UiCard.vue";
import UiEmptyState from "@/shared/components/ui/UiEmptyState.vue";
import { useRouteAccess } from "@/shared/permissions/route-access";

/** The user picked in the list: sign-in status, accounts, and the lifecycle actions. */
defineProps<{ detail: AdminUserDetail | undefined; loading: boolean; busy: boolean }>();
defineEmits<{ "toggle-status": [] }>();

const { t, formatDate } = useI18n();
const access = useRouteAccess();
const userPath = (id: string, page: string) => `/users/${encodeURIComponent(id)}/${page}`;
</script>

<template>
  <aside
    class="user-detail"
    :aria-label="t('users.detail.label')"
    aria-live="polite"
  >
    <LoadingState
      v-if="loading"
      :label="t('users.detail.loading')"
    />
    <UiEmptyState
      v-else-if="!detail"
      :title="t('users.detail.empty_title')"
      :description="t('users.detail.empty_body')"
    />
    <UiCard
      v-else
      :title="detail.profile.display_name || detail.user.email"
      :description="detail.user.email"
    >
      <dl class="user-detail__facts">
        <div>
          <dt>{{ t("users.field.status") }}</dt>
          <dd>
            <UiBadge :variant="accessStatusVariant(detail.user.status)">
              {{ t(`users.status.${detail.user.status}`) }}
            </UiBadge>
          </dd>
        </div>
        <div>
          <dt>{{ t("users.field.email_verified") }}</dt>
          <dd>{{ detail.email_verified ? t("users.detail.verified") : t("users.detail.unverified") }}</dd>
        </div>
        <div>
          <dt>{{ t("users.field.locale") }}</dt>
          <dd>{{ detail.profile.preferred_locale }} · {{ detail.profile.timezone }}</dd>
        </div>
        <div>
          <dt>{{ t("users.field.joined") }}</dt>
          <dd>{{ formatDate(detail.user.created_at) }}</dd>
        </div>
      </dl>
      <div class="user-detail__actions">
        <UiButtonLink
          variant="secondary"
          size="sm"
          :to="userPath(detail.user.id, 'edit')"
        >
          {{ t("users.detail.edit") }}
        </UiButtonLink>
        <UiButtonLink
          variant="secondary"
          size="sm"
          :to="userPath(detail.user.id, 'password-reset')"
        >
          {{ t("users.detail.reset") }}
        </UiButtonLink>
        <UiButtonLink
          v-if="access.canOpen(userPath(detail.user.id, 'providers'))"
          variant="secondary"
          size="sm"
          :to="userPath(detail.user.id, 'providers')"
        >
          {{ t("users.detail.providers") }}
        </UiButtonLink>
        <UiButton
          type="button"
          size="sm"
          :variant="detail.user.status === 'active' ? 'danger' : 'primary'"
          :loading="busy"
          :loading-label="t('common.actions.saving')"
          @click="$emit('toggle-status')"
        >
          {{ detail.user.status === "active" ? t("users.detail.disable") : t("users.detail.enable") }}
        </UiButton>
      </div>
      <h3>{{ t("users.detail.memberships") }}</h3>
      <ul
        v-if="detail.memberships.length"
        class="user-detail__accounts"
      >
        <li
          v-for="membership in detail.memberships"
          :key="membership.id"
        >
          <span>{{ membership.account_slug }}</span>
          <UiBadge :variant="accessStatusVariant(membership.status)">
            {{ t(`users.status.${membership.status}`) }}
          </UiBadge>
        </li>
      </ul>
      <p
        v-else
        class="muted"
      >
        {{ t("users.detail.no_memberships") }}
      </p>
    </UiCard>
  </aside>
</template>

<style scoped>
.user-detail {
  min-width: 0;
}

.user-detail__facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
  margin: 0 0 var(--space-5);
}

.user-detail__facts dt {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}

.user-detail__facts dd {
  margin: var(--space-1) 0 0;
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: 600;
}

.user-detail__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  padding-bottom: var(--space-5);
  border-bottom: 1px solid var(--color-border);
}

h3 {
  margin: var(--space-5) 0 var(--space-3);
  color: var(--color-text);
  font-size: var(--text-sm);
}

.user-detail__accounts {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.user-detail__accounts li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  color: var(--color-text);
  font-size: var(--text-sm);
}

.muted {
  margin: 0;
  font-size: var(--text-sm);
}
</style>
